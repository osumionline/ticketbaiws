import { spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = resolve(fileURLToPath(new URL('..', import.meta.url)));

const npmCli = process.env.npm_execpath;

if (npmCli === undefined || npmCli.length === 0) {
  throw new Error('npm_execpath is not available.');
}

const runNpm = (args, options = {}) =>
  run(process.execPath, [npmCli, ...args], options);

const tempDir = mkdtempSync(join(tmpdir(), 'ticketbaiws-package-test-'));

const run = (command, args, options = {}) => {
  const result = spawnSync(command, args, {
    cwd: options.cwd ?? rootDir,
    encoding: 'utf8',
    stdio: options.capture ? 'pipe' : 'inherit',
  });

  if (result.status !== 0) {
    if (options.capture) {
      if (result.stdout) {
        process.stdout.write(result.stdout);
      }

      if (result.stderr) {
        process.stderr.write(result.stderr);
      }
    }

    throw new Error(`Command failed: ${command} ${args.join(' ')}`);
  }

  return result;
};

try {
  runNpm(['pack', '--dry-run=false', '--pack-destination', tempDir]);

  const tarballs = readdirSync(tempDir).filter((file) => file.endsWith('.tgz'));

  if (tarballs.length !== 1) {
    throw new Error(`Expected exactly one tarball, found ${tarballs.length}.`);
  }

  const tarballPath = join(tempDir, tarballs[0]);

  const packageJson = JSON.parse(
    readFileSync(join(rootDir, 'package.json'), 'utf8'),
  );

  if (typeof packageJson.name !== 'string' || packageJson.name.length === 0) {
    throw new Error('package.json does not contain a valid package name.');
  }

  const packageName = packageJson.name;

  const packageDir = join(tempDir, 'node_modules', ...packageName.split('/'));

  runNpm(['init', '-y'], {
    cwd: tempDir,
    capture: true,
  });

  runNpm(
    [
      'install',
      tarballPath,
      '--dry-run=false',
      '--ignore-scripts',
      '--no-audit',
      '--no-fund',
      '--no-package-lock',
      '--no-save',
    ],
    {
      cwd: tempDir,
    },
  );

  if (!existsSync(packageDir)) {
    throw new Error(`Installed package not found at ${packageDir}.`);
  }

  const requiredPackagePaths = [
    'lib/index.js',
    'lib/index.d.ts',
    'README.md',
    'LICENSE',
  ];

  for (const requiredPath of requiredPackagePaths) {
    if (!existsSync(join(packageDir, requiredPath))) {
      throw new Error(`Required package path is missing: ${requiredPath}.`);
    }
  }

  const forbiddenPackagePaths = ['src', 'test', 'docs'];

  for (const forbiddenPath of forbiddenPackagePaths) {
    if (existsSync(join(packageDir, forbiddenPath))) {
      throw new Error(`Unexpected package path found: ${forbiddenPath}.`);
    }
  }

  const consumerPackageJson = join(tempDir, 'package.json');

  writeFileSync(
    consumerPackageJson,
    JSON.stringify(
      {
        private: true,
        type: 'module',
      },
      null,
      2,
    ),
    'utf8',
  );

  const runtimeFile = join(tempDir, 'runtime.mjs');

  writeFileSync(
    runtimeFile,
    `import {
  TicketBaiWsClient,
  TicketBaiWsError,
  TicketBaiWsHttpError,
  TicketBaiWsConfigurationError,
  verifyWebhookSignature
} from '${packageName}';

const validSignature = await verifyWebhookSignature(
  'The quick brown fox jumps over the lazy dog',
  '97yD9DBThCSxMpjmqm+xQ+9NWaFJRhdZl0edvC0aPNg=',
  'key'
);

if (validSignature !== true) {
  throw new Error('Webhook signature verification failed.');
}

const invalidSignature = await verifyWebhookSignature(
  'Modified body',
  '97yD9DBThCSxMpjmqm+xQ+9NWaFJRhdZl0edvC0aPNg=',
  'key'
);

if (invalidSignature !== false) {
  throw new Error('Invalid webhook signature was accepted.');
}

const fetchImplementation = async () =>
	new Response(
		JSON.stringify({
			result: 'OK',
			return: [],
			msg: null
		}),
		{
			status: 200,
			headers: {
				'Content-Type': 'application/json'
			}
		}
	);

const client = new TicketBaiWsClient({
	token: 'test-token',
	issuerNif: '00000014Z',
	environment: 'test',
	fetch: fetchImplementation
});

const methods = [
  client.system.status,

  client.invoices.create,
  client.invoices.completeSimplified,
  client.invoices.get,
  client.invoices.getXml,
  client.invoices.getPdf,
  client.invoices.getFacturaE,
  client.invoices.list,
  client.invoices.cancel,
  client.invoices.resend,

  client.validation.aeat,
  client.validation.vies,

  client.companies.create,
  client.companies.update,
  client.companies.list,

  client.licenses.create,
  client.licenses.list,

  client.webhooks.create,
  client.webhooks.update,
  client.webhooks.get,
  client.webhooks.delete,
  client.webhooks.list,

  client.verifactu.representation.getTemplate,
  client.verifactu.representation.upload,
  client.verifactu.representation.get,
  client.verifactu.representation.revoke,

  client.bizkaia.epigraphs.list,

  client.bizkaia.lroe.receivedInvoices.create,
  client.bizkaia.lroe.receivedInvoices.update,
  client.bizkaia.lroe.receivedInvoices.list,
  client.bizkaia.lroe.receivedInvoices.cancel,

  client.bizkaia.lroe.expensesWithoutInvoice.create,
  client.bizkaia.lroe.expensesWithoutInvoice.update,
  client.bizkaia.lroe.expensesWithoutInvoice.list,
  client.bizkaia.lroe.expensesWithoutInvoice.cancel,

  client.bizkaia.lroe.cashCollections.create,
  client.bizkaia.lroe.cashCollections.update,
  client.bizkaia.lroe.cashCollections.list,
  client.bizkaia.lroe.cashCollections.cancel,

  client.bizkaia.lroe.cashPayments.create,
  client.bizkaia.lroe.cashPayments.update,
  client.bizkaia.lroe.cashPayments.list,
  client.bizkaia.lroe.cashPayments.cancel,

  client.spfe.statuses.create,
  client.spfe.statuses.list,
  client.spfe.receivedInvoices.list,

  client.billing.customers.list,
  client.billing.customers.get,
  client.billing.customers.create,
  client.billing.customers.update,

  client.billing.products.list,
  client.billing.products.get,
];

if (
	methods.some(
		method =>
			typeof method !== 'function'
	)
) {
	throw new Error(
		'One or more public methods are missing from the installed package.'
	);
}

if (
	!(
		new TicketBaiWsError(
			'test'
		)
		instanceof Error
	)
) {
	throw new Error(
		'Public error hierarchy is not available from the installed package.'
	);
}

let retryAttempts = 0;

const retryClient = new TicketBaiWsClient({
  token: 'test-token',
  issuerNif: '00000014Z',
  environment: 'test',
  retry: {
    maxRetries: 1,
    initialDelayMs: 1,
    maxDelayMs: 10,
    jitter: 0
  },
  fetch: async (input, init) => {
    retryAttempts++;

    if (
      input !== 'https://api-test.ticketbaiws.eus/validar-nif/' ||
      init?.method !== 'POST'
    ) {
      throw new Error('Unexpected request during retry smoke test.');
    }

    if (retryAttempts === 1) {
      return new Response('Rate limit exceeded', {
        status: 429,
        headers: {
          'Retry-After': '0'
        }
      });
    }

    return new Response(
      JSON.stringify({
        result: 'OK',
        return: {
          nif: 'B01000012',
          nombre: 'Example Company',
          resultado: 'IDENTIFICADO'
        },
        msg: null
      }),
      {
        status: 200
      }
    );
  }
});

const retryResponse = await retryClient.validation.aeat({
  nif: 'B01000012'
});

if (
  retryAttempts !== 2 ||
  retryResponse.result !== 'OK' ||
  retryResponse.return.resultado !== 'IDENTIFICADO'
) {
  throw new Error(
    'Automatic POST retry failed in the installed package.'
  );
}

let noRetryAttempts = 0;
let noRetryError;

const noRetryClient = new TicketBaiWsClient({
  token: 'test-token',
  issuerNif: '00000014Z',
  environment: 'test',
  fetch: async () => {
    noRetryAttempts++;

    return new Response('Rate limit exceeded', {
      status: 429,
      headers: {
        'Retry-After': '30'
      }
    });
  }
});

try {
  await noRetryClient.system.status();
} catch (error) {
  noRetryError = error;
}

if (
  noRetryAttempts !== 1 ||
  !(noRetryError instanceof TicketBaiWsHttpError) ||
  noRetryError.status !== 429 ||
  noRetryError.retryAfter !== '30'
) {
  throw new Error(
    'Default HTTP retry behavior is not backwards compatible.'
  );
}

let protectedRequests = 0;
let configurationError;

const protectedClient = new TicketBaiWsClient({
  token: 'test-token',
  issuerNif: '00000014Z',
  environment: 'test',
  fetch: async () => {
    protectedRequests++;

    return new Response(
      JSON.stringify({
        result: 'OK',
        return: [],
        msg: null
      }),
      {
        status: 200
      }
    );
  }
});

try {
  await protectedClient.companies.list();
} catch (error) {
  configurationError = error;
}

if (
  protectedRequests !== 0 ||
  !(configurationError instanceof TicketBaiWsConfigurationError)
) {
  throw new Error(
    'Production-only protection failed in the installed package.'
  );
}

console.log(
	'Runtime package smoke test OK.'
);
`,
    'utf8',
  );

  const typecheckFile = join(tempDir, 'typecheck.ts');

  writeFileSync(
    typecheckFile,
    `import {
  TicketBaiWsClient,
  type TicketBaiWsClientOptions,
  type TicketBaiWsCreateCompanyRequest,
  type TicketBaiWsUpdateCompanyRequest,
  type TicketBaiWsCompleteInvoiceRequest,
  type TicketBaiWsStatusResponse,
  type TicketBaiWsCreateInvoiceRequest,
  type TicketBaiWsRepresentationUploadRequest,
  type TicketBaiWsViesValidationRequest,
  type TicketBaiWsMutateLroeCashCollectionsRequest,
  type TicketBaiWsMutateLroeCashPaymentsRequest,
  type TicketBaiWsCreateLroeReceivedInvoicesRequest,
  type TicketBaiWsMutateLroeExpensesWithoutInvoiceRequest,
  type TicketBaiWsWebhookEvent,
  type TicketBaiWsWebhookNotificationByEvent,
  type TicketBaiWsDeleteWebhookResponse,
  type TicketBaiWsSpfeStatusRequest,
  type TicketBaiWsListSpfeReceivedInvoicesRequest,
  type TicketBaiWsCreateBillingCustomerRequest,
  type TicketBaiWsUpdateBillingCustomerRequest,
  type TicketBaiWsListBillingCustomersResponse,
  type TicketBaiWsBillingProduct,
  type TicketBaiWsListBillingProductsResponse,
  type TicketBaiWsLroeReceivedInvoice,
  type TicketBaiWsLroeReceivedInvoiceUpdate,
  type TicketBaiWsLroeReceivedInvoiceBase,
  type TicketBaiWsLroeReceivedInvoiceUpdateBase,
  verifyWebhookSignature,
  type TicketBaiWsRetryOptions,
  type TicketBaiWsHttpMethod
} from '${packageName}';

const retryMethods: readonly TicketBaiWsHttpMethod[] = [
  'GET',
  'POST',
];

const retryOptions: TicketBaiWsRetryOptions = {
  maxRetries: 3,
  initialDelayMs: 1000,
  maxDelayMs: 30000,
  backoffFactor: 2,
  jitter: 0.2,
  methods: retryMethods,
};

const options: TicketBaiWsClientOptions = {
	token: 'test-token',
	issuerNif: '00000014Z',
	environment: 'test',
  retry: retryOptions,
	fetch: async () =>
		new Response(
			JSON.stringify({
				result: 'OK',
				return: [],
				msg: null
			}),
			{
				status: 200,
				headers: {
					'Content-Type': 'application/json'
				}
			}
		)
};

const client =
	new TicketBaiWsClient(
		options
	);

const invoice:
	TicketBaiWsCreateInvoiceRequest = {
	fecha: '17/08/2026',
	hora: '12:00:00',
	simplificada: true,
	serie: 'S',
	numero: '1',
	rectificativa: false,
	retencion: 0,
	lineas: [
		{
			cantidad: 1,
			importe_unitario: 10,
			tipo_iva: 21,
			tipo_req: 0
		}
	],
	total_factura: 12.1
};

const company:
	TicketBaiWsCreateCompanyRequest = {
	nombre_social: 'Empresa S.L.',
	nif: 'B01000012',
	direccion: 'Calle 1',
	poblacion: 'Bilbao',
	provincia: 'Bizkaia',
	cp: '48001',
  diputacion: 2,
  sii: false
};

const companySiiUpdate: TicketBaiWsUpdateCompanyRequest = {
  sii: true
};

const completeInvoice: TicketBaiWsCompleteInvoiceRequest = {
  fecha: '30/11/2026',
  hora: '12:00:00',
  nif: 'B01000012',
  nombre: 'Example Company S.L.',
  direccion: 'Calle 1',
  cp: '48001',
  poblacion: 'Bilbao',
  provincia: 'Bizkaia',
  serie: 'A',
  numero: '1',
  simplificadas: [
    {
      serie: 'S',
      numero: '1',
      fecha: '29/11/2026'
    }
  ]
};

const systemStatus: TicketBaiWsStatusResponse = {
  result: 'OK',
  return: null,
  msg: 'Ready'
};

const systemStatusResult: Promise<TicketBaiWsStatusResponse> =
  client.system.status();

const vies:
	TicketBaiWsViesValidationRequest = {
	nif: 'B01000012',
	pais: 'ES'
};

const receivedInvoices:
	TicketBaiWsCreateLroeReceivedInvoicesRequest = {
	ejercicio: 2026,
	facturas: []
};


const receivedInvoiceWithAmountAlias:
  TicketBaiWsLroeReceivedInvoice = {
    fecha: '26/11/2026',
    nif: 'B01000012',
    nombre_social: 'Proveedor de ejemplo S.L.',
    num_factura: 'F-2026-001',
    descripcion: 'Compra de material',
    importacion: false,
    tipo_factura: 'compras',
    importe_total: 121,
    bases: [
      {
        importe: 100,
        tipo_iva: 21,
        tipo_req: 0
      }
    ],
    rectificativa: false
  };

const updatedReceivedInvoiceWithAmountAlias:
  TicketBaiWsLroeReceivedInvoiceUpdate = {
    ...receivedInvoiceWithAmountAlias,
    descripcion: 'Descripción modificada',
    bases: [
      {
        importe: 100,
        tipo_iva: 21,
        tipo_req: 0
      }
    ],
    rectificativa: true,
    fecha_rectificada: '13/11/2026'
  };

const receivedInvoiceBaseWithBothAmounts:
  TicketBaiWsLroeReceivedInvoiceBase = {
    base_imponible: 100,
    importe: 100,
    tipo_iva: 21,
    tipo_req: 0
  };

const updatedReceivedInvoiceBaseWithAlias:
  TicketBaiWsLroeReceivedInvoiceUpdateBase = {
    importe: 100,
    tipo_iva: 21,
    tipo_req: 0,
    tipo: 'compras',
    cuota_soportada: 21,
    cuota_deducible: 21,
    epigrafe: '197210',
    bien_afecto_irpf_iva: 'I',
    importe_gasto_irpf: 100,
    concepto_contable: 600,
    referencia_bien: 'ASSET-001',
    modo_recargo_simplificado: 'N'
  };

// @ts-expect-error At least one amount field is required.
const receivedInvoiceBaseWithoutAmount: TicketBaiWsLroeReceivedInvoiceBase = { tipo_iva: 21, tipo_req: 0 };

// @ts-expect-error At least one amount field is required.
const updatedReceivedInvoiceBaseWithoutAmount: TicketBaiWsLroeReceivedInvoiceUpdateBase = { tipo_iva: 21, tipo_req: 0 };

// @ts-expect-error Rectifying invoices require fecha_rectificada.
const receivedInvoiceWithoutRectificationDate: TicketBaiWsLroeReceivedInvoice = { ...receivedInvoiceWithAmountAlias, rectificativa: true };

// @ts-expect-error Rectifying updates require fecha_rectificada.
const updatedReceivedInvoiceWithoutRectificationDate: TicketBaiWsLroeReceivedInvoiceUpdate = { ...receivedInvoiceWithAmountAlias, rectificativa: true };

const collections:
	TicketBaiWsMutateLroeCashCollectionsRequest = {
	ejercicio: 2026,
	cobros: []
};

const payments:
	TicketBaiWsMutateLroeCashPaymentsRequest = {
	ejercicio: 2026,
	pagos: []
};

const upload:
	TicketBaiWsRepresentationUploadRequest = {
	file: new Blob(
		['pdf'],
		{
			type: 'application/pdf'
		}
	)
};

const webhookEvents: readonly TicketBaiWsWebhookEvent[] = [
  'cambio_estado',
  'spfe_recibida'
];


const webhookNotification:
  TicketBaiWsWebhookNotificationByEvent['spfe_recibida'] = {
    codigo_webhook: 'hook-01',
    nif: 'B01000012',
    evento: 'spfe_recibida',
    id: 57,
    factura: 'F-2026-001',
    fecha_factura: '03/11/2026',
    tipo_factura: '380',
    copia: false,
    nif_emisor: 'B01000012',
    nombre_emisor: 'Proveedor de ejemplo S.L.',
    base: 100,
    cuota: 21,
    total: 121,
    vencimiento: null,
    estado: 'pendiente',
    localizador: 'test-locator',
    fecha_descarga: null
  };

const deletedWebhook: TicketBaiWsDeleteWebhookResponse = {
  result: 'OK',
  return: [],
  msg: null
};

const expenses:
  TicketBaiWsMutateLroeExpensesWithoutInvoiceRequest = {
    ejercicio: 2026,
    gastos: [
      {
        fecha_operacion: '01/11/2026',
        concepto: '626',
        importe: 12.5
      }
    ]
  };

const spfeStatus: TicketBaiWsSpfeStatusRequest = {
  estado: 'pago',
  factura: 'F-2026-001',
  fecha_factura: '01/11/2026',
  nif_emisor: 'B01000012',
  nombre_emisor: 'Proveedor de ejemplo S.L.',
  vencimiento: '01/12/2026'
};

const spfeReceivedFilters:
  TicketBaiWsListSpfeReceivedInvoicesRequest = {
    desde_id: 0,
    limite: 500,
    ubl: true
  };

const billingCustomer:
  TicketBaiWsCreateBillingCustomerRequest = {
    nombre: 'Cliente de prueba'
  };

const billingCustomerAlias:
  TicketBaiWsCreateBillingCustomerRequest = {
    nombre_social: 'Cliente mediante alias',
    pais_cliente: 'ES'
  };

const billingCustomerBothNames:
  TicketBaiWsCreateBillingCustomerRequest = {
    nombre: 'Cliente principal',
    nombre_social: 'Cliente alternativo'
  };

// @ts-expect-error A customer name is required.
const billingCustomerWithoutName: TicketBaiWsCreateBillingCustomerRequest = { pais: 'ES' };

const billingCustomerUpdate:
  TicketBaiWsUpdateBillingCustomerRequest = {
    email: 'cliente@example.com',
    nombre_social: 'Nombre actualizado',
    pais_cliente: 'FR'
  };

const billingCustomers:
  TicketBaiWsListBillingCustomersResponse = {
    result: 'OK',
    return: [],
    msg: null,
    count: 0
  };

const billingProduct: TicketBaiWsBillingProduct = {
  codigo: '00123',
  referencia: 'REF-001',
  descripcion: 'Producto de prueba',
  nombre_en: 'Test product',
  nombre_eu: 'Probako produktua',
  marca: '',
  familia: 'Servicios',
  codigo_familia: '12',
  hs_code: '',
  cantidad: 1,
  importe_unitario: 100,
  tipo_iva: 21,
  tipo_req: 0,
  tipo_retencion: 0
};

const billingProducts:
  TicketBaiWsListBillingProductsResponse = {
    result: 'OK',
    return: [billingProduct],
    msg: null,
    count: 1
  };

const verifySignatureResult: Promise<boolean> =
  verifyWebhookSignature(
    new Uint8Array([1, 2, 3]),
    null,
    'webhook-secret',
  );

void verifySignatureResult;
void client;
void invoice;
void company;
void companySiiUpdate;
void completeInvoice;
void systemStatus;
void systemStatusResult;
void vies;
void receivedInvoices;
void collections;
void payments;
void upload;
void webhookEvents;
void webhookNotification;
void deletedWebhook;
void expenses;
void spfeStatus;
void spfeReceivedFilters;
void billingCustomer;
void billingCustomerAlias;
void billingCustomerBothNames;
void billingCustomerWithoutName;
void billingCustomerUpdate;
void billingCustomers;
void billingProduct;
void billingProducts;
void receivedInvoiceWithAmountAlias;
void updatedReceivedInvoiceWithAmountAlias;
void receivedInvoiceBaseWithBothAmounts;
void updatedReceivedInvoiceBaseWithAlias;
void receivedInvoiceBaseWithoutAmount;
void updatedReceivedInvoiceBaseWithoutAmount;
void receivedInvoiceWithoutRectificationDate;
void updatedReceivedInvoiceWithoutRectificationDate;
`,
    'utf8',
  );

  const tsconfigFile = join(tempDir, 'tsconfig.json');

  writeFileSync(
    tsconfigFile,
    JSON.stringify(
      {
        compilerOptions: {
          target: 'ES2022',
          module: 'NodeNext',
          moduleResolution: 'NodeNext',
          lib: ['ES2022', 'DOM', 'DOM.Iterable'],
          strict: true,
          noEmit: true,
          skipLibCheck: false,
        },
        include: ['typecheck.ts'],
      },
      null,
      2,
    ),
    'utf8',
  );

  run('node', [runtimeFile], {
    cwd: tempDir,
  });

  const tscPath = join(rootDir, 'node_modules', 'typescript', 'bin', 'tsc');

  if (!existsSync(tscPath)) {
    throw new Error(
      'TypeScript compiler not found. Run npm install before test:package.',
    );
  }

  run('node', [tscPath, '--project', tsconfigFile], {
    cwd: tempDir,
  });

  console.log('Type declaration package smoke test OK.');
} finally {
  rmSync(tempDir, {
    recursive: true,
    force: true,
  });
}
