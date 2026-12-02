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

  client.sii.list,
  client.sii.issuedInvoices.list,

  client.sii.receivedInvoices.list,
  client.sii.receivedInvoices.submit,
  client.sii.receivedInvoices.cancel,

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

const siiSubmitRequest = {
  sincrono: false,
  facturas: [
    {
      fecha: '20/11/2026',
      nombre_social: 'Example Supplier S.L.',
      nif: 'B01000012',
      serie: 'A',
      num_factura: '0001',
      importe_total: 121,
      regimen_iva: '01',
      bases: [
        {
          base_imponible: 100,
          tipo_iva: 21,
          tipo_req: 0
        }
      ]
    }
  ]
};

const siiCancelRequest = {
  sincrono: true,
  facturas: [
    {
      nif: 'B01000012',
      serie: 'A',
      num_factura: '0001',
      fecha: '20/11/2026'
    }
  ]
};

const siiExpectedRequests = [
  {
    method: 'GET',
    path: 'sii-envios/?limite=100&offset=0',
    body: undefined,
    data: []
  },
  {
    method: 'GET',
    path: 'sii-envios/?estado=CORRECTO&libro=emitidas',
    body: undefined,
    data: [
      {
        id: 1,
        serie: 'A',
        numero: '0001',
        factura: 'A0001',
        fecha_emision: '20/11/2026',
        periodo: '2026-11',
        libro: 'emitidas',
        territorio: 'AEAT',
        operacion: 'alta',
        estado: 'CORRECTO',
        csv: 'EXAMPLE-CSV',
        errores: [],
        avisos: [],
        fecha_limite: '30/11/2026',
        fecha_envio: '24/11/2026 10:12:03',
        intentos: 1
      }
    ]
  },
  {
    method: 'GET',
    path: 'sii-recibidas/?offset=100&nif_emisor=B01000012',
    body: undefined,
    data: []
  },
  {
    method: 'POST',
    path: 'sii-recibidas/',
    body: siiSubmitRequest,
    data: [
      {
        serie: 'A',
        num_factura: '0001',
        nif: 'B01000012',
        result: 'OK',
        id: 2,
        operacion: 'alta',
        errores: [],
        avisos: []
      }
    ]
  },
  {
    method: 'DELETE',
    path: 'sii-recibidas/',
    body: siiCancelRequest,
    data: [
      {
        serie: 'A',
        num_factura: '0001',
        nif: 'B01000012',
        result: 'OK',
        id: 3,
        operacion: 'baja',
        errores: [],
        estado: 'CORRECTO',
        csv: 'EXAMPLE-CSV'
      }
    ]
  }
];

let siiRequestIndex = 0;

const siiClient = new TicketBaiWsClient({
  token: 'test-token',
  issuerNif: '00000014Z',
  environment: 'test',
  fetch: async (input, init) => {
    const expected = siiExpectedRequests[siiRequestIndex++];

    if (expected === undefined) {
      throw new Error('Unexpected SII request.');
    }

    if (
      input !== 'https://api-test.ticketbaiws.eus/' + expected.path ||
      init?.method !== expected.method ||
      init?.body !== JSON.stringify(expected.body)
    ) {
      throw new Error('Invalid SII HTTP request.');
    }

    const headers = new Headers(init?.headers);

    if (
      headers.get('Token') !== 'test-token' ||
      headers.get('Nif') !== '00000014Z' ||
      headers.get('Accept') !== 'application/json'
    ) {
      throw new Error('Invalid SII request headers.');
    }

    if (expected.body === undefined) {
      if (headers.has('Content-Type')) {
        throw new Error('Unexpected SII GET Content-Type.');
      }
    } else if (
      headers.get('Content-Type') !== 'application/json'
    ) {
      throw new Error('Invalid SII JSON Content-Type.');
    }

    return new Response(
      JSON.stringify({
        result: 'OK',
        return: expected.data,
        msg: null
      }),
      {
        status: 200
      }
    );
  }
});

const siiGeneralResult = await siiClient.sii.list({
  limite: 100,
  offset: 0
});

const siiIssuedResult = await siiClient.sii.issuedInvoices.list({
  estado: 'CORRECTO'
});

const siiReceivedResult = await siiClient.sii.receivedInvoices.list({
  offset: 100,
  nif_emisor: 'B01000012'
});

const siiSubmitResult = await siiClient.sii.receivedInvoices.submit(
  siiSubmitRequest
);

const siiCancelResult = await siiClient.sii.receivedInvoices.cancel(
  siiCancelRequest
);

const siiResponses = [
  siiGeneralResult,
  siiIssuedResult,
  siiReceivedResult,
  siiSubmitResult,
  siiCancelResult
];

if (siiRequestIndex !== siiExpectedRequests.length) {
  throw new Error('Unexpected number of SII requests.');
}

for (let index = 0; index < siiResponses.length; index++) {
  const response = siiResponses[index];
  const expected = siiExpectedRequests[index];

  if (
    response.result !== 'OK' ||
    JSON.stringify(response.return) !== JSON.stringify(expected.data) ||
    response.msg !== null
  ) {
    throw new Error('Invalid SII response from the installed package.');
  }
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
  type TicketBaiWsHttpMethod,
  type TicketBaiWsSiiBook,
  type TicketBaiWsSiiDocumentType,
  type TicketBaiWsSiiExpenseType,
  type TicketBaiWsSiiMutationResult,
  type TicketBaiWsSiiOperation,
  type TicketBaiWsSiiRectificationType,
  type TicketBaiWsSiiStatus,
  type TicketBaiWsSiiRecord,
  type TicketBaiWsListSiiIssuedInvoicesRequest,
  type TicketBaiWsListSiiIssuedInvoicesResponse,
  type TicketBaiWsSiiIssuedInvoiceRecord,
  type TicketBaiWsCancelSiiReceivedInvoice,
  type TicketBaiWsCancelSiiReceivedInvoicesRequest,
  type TicketBaiWsCancelSiiReceivedInvoicesResponse,
  type TicketBaiWsListSiiReceivedInvoicesRequest,
  type TicketBaiWsListSiiReceivedInvoicesResponse,
  type TicketBaiWsSiiReceivedInvoice,
  type TicketBaiWsSiiReceivedInvoiceBase,
  type TicketBaiWsSiiReceivedInvoiceOperationResult,
  type TicketBaiWsSiiReceivedInvoiceRecord,
  type TicketBaiWsSubmitSiiReceivedInvoicesRequest,
  type TicketBaiWsSubmitSiiReceivedInvoicesResponse,
  type TicketBaiWsSiiSentWebhookNotification,
  type TicketBaiWsSiiWebhookStatus,
  type TicketBaiWsWebhookSiiError,
  type TicketBaiWsWebhookNotification,
  type TicketBaiWsWebhookNotificationHeaders,
  type TicketBaiWsSiiError,
  type TicketBaiWsSiiMutationOperation,
  type TicketBaiWsSiiTerritory,
  type TicketBaiWsSiiWarning,
  type TicketBaiWsSiiReceivedInvoiceBaseAmount,
  type TicketBaiWsSiiReceivedInvoiceBaseFields,
  type TicketBaiWsSiiReceivedInvoiceFields,
  type TicketBaiWsSiiReceivedInvoiceRectification,
  type TicketBaiWsListSiiRecordsRequest,
  type TicketBaiWsListSiiRecordsResponse,
  type TicketBaiWsSiiListFilters,
  type TicketBaiWsCompany,
  type TicketBaiWsCompanyResponse,
  type TicketBaiWsListCompaniesResponse,
  type TicketBaiWsCancelLroeCashCollection,
  type TicketBaiWsCancelLroeCashCollectionsRequest,
  type TicketBaiWsCancelLroeCashCollectionWithInvoice,
  type TicketBaiWsCancelLroeCashCollectionWithoutInvoice,
  type TicketBaiWsCancelLroeCashPayment,
  type TicketBaiWsCancelLroeCashPaymentsRequest,
  type TicketBaiWsCancelLroeCashPaymentWithInvoice,
  type TicketBaiWsCancelLroeCashPaymentWithoutInvoice,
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

const companyWithoutSettings: TicketBaiWsCreateCompanyRequest = {
  nombre_social: 'Empresa S.L.',
  nif: 'B01000012',
  direccion: 'Calle 1',
  poblacion: 'Bilbao',
  provincia: 'Bizkaia',
  cp: '48001',
  diputacion: 2
};

const companyUpdateWithoutSettings: TicketBaiWsUpdateCompanyRequest = {
  nombre_comercial: 'Updated Company'
};

const companyRecord: TicketBaiWsCompany = {
  id: '100',
  id_licencia: '200',
  epigrafe: '',
  nombre_social: 'Empresa S.L.',
  nombre_comercial: 'Empresa',
  nif: 'B01000012',
  direccion: 'Calle 1',
  poblacion: 'Bilbao',
  provincia: 'Bizkaia',
  cp: '48001',
  email: 'example@example.com',
  web: 'https://example.com',
  diputacion: 2,
  token: 'mock-production-token',
  token_test: 'mock-test-token',
  autorenovacion: true,
  sii: false,
  spfe: true
};

const companyResponse: TicketBaiWsCompanyResponse = {
  result: 'OK',
  return: companyRecord,
  msg: null
};

const companiesResponse: TicketBaiWsListCompaniesResponse = {
  result: 'OK',
  return: [companyRecord],
  msg: null
};

const companySii: boolean = companyResponse.return.sii;
const companySpfe: boolean = companyResponse.return.spfe;

const companyCreatePromise: Promise<TicketBaiWsCompanyResponse> =
  client.companies.create(companyWithoutSettings);

const companyUpdatePromise: Promise<TicketBaiWsCompanyResponse> =
  client.companies.update(
    'B01000012',
    companyUpdateWithoutSettings
  );

const companiesPromise: Promise<TicketBaiWsListCompaniesResponse> =
  client.companies.list();

const { sii: omittedSii, ...companyWithoutSii } = companyRecord;
const { spfe: omittedSpfe, ...companyWithoutSpfe } = companyRecord;

// @ts-expect-error Company responses require sii.
const invalidCompanyWithoutSii: TicketBaiWsCompany = companyWithoutSii;

// @ts-expect-error Company responses require spfe.
const invalidCompanyWithoutSpfe: TicketBaiWsCompany = companyWithoutSpfe;

const cancelCollectionWithInvoice:
  TicketBaiWsCancelLroeCashCollectionWithInvoice = {
    tipo_operacion: 'con_factura',
    fecha_cobro: '26/11/2026',
    num_factura: '123',
    fecha_factura: '20/11/2026'
  };

const cancelCollectionWithoutInvoice:
  TicketBaiWsCancelLroeCashCollectionWithoutInvoice = {
    tipo_operacion: 'sin_factura',
    fecha_cobro: '26/11/2026',
    fecha_operacion: '20/11/2026',
    tipo_ingreso: '2',
    linea: 1
  };

const cancelCollectionsRequest:
  TicketBaiWsCancelLroeCashCollectionsRequest = {
    ejercicio: 2026,
    cobros: [
      cancelCollectionWithInvoice,
      cancelCollectionWithoutInvoice
    ]
  };

const cancelPaymentWithInvoice:
  TicketBaiWsCancelLroeCashPaymentWithInvoice = {
    tipo_operacion: 'con_factura',
    fecha_pago: '26/11/2026',
    nif: 'B01000012',
    num_factura: '456',
    fecha_factura: '20/11/2026'
  };

const cancelPaymentWithoutInvoice:
  TicketBaiWsCancelLroeCashPaymentWithoutInvoice = {
    tipo_operacion: 'sin_factura',
    fecha_pago: '26/11/2026',
    fecha_operacion: '20/11/2026',
    concepto: '626',
    linea: 1
  };

const cancelPaymentsRequest:
  TicketBaiWsCancelLroeCashPaymentsRequest = {
    ejercicio: 2026,
    pagos: [
      cancelPaymentWithInvoice,
      cancelPaymentWithoutInvoice
    ]
  };

const cancelCollectionsPromise =
  client.bizkaia.lroe.cashCollections.cancel(
    cancelCollectionsRequest
  );

const cancelPaymentsPromise =
  client.bizkaia.lroe.cashPayments.cancel(
    cancelPaymentsRequest
  );

// @ts-expect-error Cancellation requires an explicit operation type.
const invalidCancelCollectionWithoutType: TicketBaiWsCancelLroeCashCollection = { fecha_cobro: '26/11/2026', num_factura: '123', fecha_factura: '20/11/2026' };

// @ts-expect-error Invoice-related collections require the invoice number.
const invalidCancelCollectionWithoutNumber: TicketBaiWsCancelLroeCashCollection = { tipo_operacion: 'con_factura', fecha_cobro: '26/11/2026', fecha_factura: '20/11/2026' };

// @ts-expect-error Invoice-related collections require the invoice date.
const invalidCancelCollectionWithoutInvoiceDate: TicketBaiWsCancelLroeCashCollection = { tipo_operacion: 'con_factura', fecha_cobro: '26/11/2026', num_factura: '123' };

// @ts-expect-error Collections without an invoice require the operation date.
const invalidCancelCollectionWithoutOperationDate: TicketBaiWsCancelLroeCashCollection = { tipo_operacion: 'sin_factura', fecha_cobro: '26/11/2026', tipo_ingreso: '2', linea: 1 };

// @ts-expect-error Collections without an invoice require an income type.
const invalidCancelCollectionWithoutIncomeType: TicketBaiWsCancelLroeCashCollection = { tipo_operacion: 'sin_factura', fecha_cobro: '26/11/2026', fecha_operacion: '20/11/2026', linea: 1 };

// @ts-expect-error Collections without an invoice require a line number.
const invalidCancelCollectionWithoutLine: TicketBaiWsCancelLroeCashCollection = { tipo_operacion: 'sin_factura', fecha_cobro: '26/11/2026', fecha_operacion: '20/11/2026', tipo_ingreso: '2' };

// @ts-expect-error Cancellation requires an explicit operation type.
const invalidCancelPaymentWithoutType: TicketBaiWsCancelLroeCashPayment = { fecha_pago: '26/11/2026', nif: 'B01000012', num_factura: '456', fecha_factura: '20/11/2026' };

// @ts-expect-error Invoice-related payments require the supplier NIF.
const invalidCancelPaymentWithoutNif: TicketBaiWsCancelLroeCashPayment = { tipo_operacion: 'con_factura', fecha_pago: '26/11/2026', num_factura: '456', fecha_factura: '20/11/2026' };

// @ts-expect-error Invoice-related payments require the invoice number.
const invalidCancelPaymentWithoutNumber: TicketBaiWsCancelLroeCashPayment = { tipo_operacion: 'con_factura', fecha_pago: '26/11/2026', nif: 'B01000012', fecha_factura: '20/11/2026' };

// @ts-expect-error Invoice-related payments require the invoice date.
const invalidCancelPaymentWithoutInvoiceDate: TicketBaiWsCancelLroeCashPayment = { tipo_operacion: 'con_factura', fecha_pago: '26/11/2026', nif: 'B01000012', num_factura: '456' };

// @ts-expect-error Payments without an invoice require the operation date.
const invalidCancelPaymentWithoutOperationDate: TicketBaiWsCancelLroeCashPayment = { tipo_operacion: 'sin_factura', fecha_pago: '26/11/2026', concepto: '626', linea: 1 };

// @ts-expect-error Payments without an invoice require an expense concept.
const invalidCancelPaymentWithoutConcept: TicketBaiWsCancelLroeCashPayment = { tipo_operacion: 'sin_factura', fecha_pago: '26/11/2026', fecha_operacion: '20/11/2026', linea: 1 };

// @ts-expect-error Payments without an invoice require a line number.
const invalidCancelPaymentWithoutLine: TicketBaiWsCancelLroeCashPayment = { tipo_operacion: 'sin_factura', fecha_pago: '26/11/2026', fecha_operacion: '20/11/2026', concepto: '626' };

// @ts-expect-error Cash payments use concepto instead of tipo_ingreso.
const invalidCancelPaymentIncomeType: TicketBaiWsCancelLroeCashPayment = { ...cancelPaymentWithoutInvoice, tipo_ingreso: '2' };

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
  'spfe_envio',
  'spfe_estado',
  'spfe_recibida',
  'sii_envio'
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

const siiBook: TicketBaiWsSiiBook = 'recibidas';
const siiStatus: TicketBaiWsSiiStatus = 'CORRECTO';
const siiOperation: TicketBaiWsSiiOperation = 'alta';
const siiMutationResult: TicketBaiWsSiiMutationResult = 'OK';
const siiDocumentType: TicketBaiWsSiiDocumentType = '07';
const siiExpenseType: TicketBaiWsSiiExpenseType = 'gasto';
const siiRectificationType: TicketBaiWsSiiRectificationType = 'I';

const siiTerritory: TicketBaiWsSiiTerritory = 'AEAT';

const siiError: TicketBaiWsSiiError = {
  codigo: 'DATOS',
  descripcion: 'Invalid invoice data'
};

const siiWarning: TicketBaiWsSiiWarning = {
  codigo: 'EXAMPLE',
  descripcion: 'Example warning',
  extra: true
};

const siiRecord: TicketBaiWsSiiRecord = {
  id: 1,
  serie: 'A',
  numero: '0001',
  factura: 'A0001',
  fecha_emision: '20/11/2026',
  periodo: '2026-11',
  libro: siiBook,
  territorio: siiTerritory,
  estado: siiStatus,
  operacion: siiOperation,
  csv: 'EXAMPLE-CSV',
  errores: [],
  avisos: [siiWarning],
  fecha_limite: '30/11/2026',
  fecha_envio: '24/11/2026 10:12:03',
  intentos: 1
};

const siiIssuedRecord: TicketBaiWsSiiIssuedInvoiceRecord = {
  ...siiRecord,
  libro: 'emitidas'
};

const siiReceivedRecord: TicketBaiWsSiiReceivedInvoiceRecord = {
  ...siiRecord,
  libro: 'recibidas'
};

const siiCommonFilters: TicketBaiWsSiiListFilters = {
  estado: siiStatus,
  desde: '01/11/2026',
  hasta: '30/11/2026',
  limite: 100,
  offset: 0
};

const siiGeneralFilters: TicketBaiWsListSiiRecordsRequest = {
  ...siiCommonFilters,
  libro: 'recibidas'
};

const siiIssuedFilters: TicketBaiWsListSiiIssuedInvoicesRequest = {
  ...siiCommonFilters
};

const siiReceivedFilters: TicketBaiWsListSiiReceivedInvoicesRequest = {
  ...siiCommonFilters,
  nif_emisor: 'B01000012'
};

const siiBase: TicketBaiWsSiiReceivedInvoiceBase = {
  base_imponible: 100,
  tipo_iva: 21,
  tipo_req: 0,
  cuota_soportada: 21,
  cuota_deducible: 21,
  tipo: siiExpenseType
};

const siiInvoice: TicketBaiWsSiiReceivedInvoice = {
  fecha: '20/11/2026',
  fecha_registro_contable: '24/11/2026',
  nombre_social: 'Example Supplier S.L.',
  nif: 'B01000012',
  serie: 'A',
  num_factura: '0001',
  importe_total: 121,
  regimen_iva: '01',
  bases: [siiBase]
};

const siiRectifiedInvoice: TicketBaiWsSiiReceivedInvoice = {
  ...siiInvoice,
  num_factura: '0002',
  rectificativa: true,
  num_factura_rectificada: '0001',
  fecha_rectificada: '20/11/2026',
  tipo_rectificativa: siiRectificationType
};

const siiAliasAmount: TicketBaiWsSiiReceivedInvoiceBaseAmount = {
  importe: 100
};

const siiBaseFields: TicketBaiWsSiiReceivedInvoiceBaseFields = {
  tipo_iva: 21
};

const siiAliasBase: TicketBaiWsSiiReceivedInvoiceBase = {
  ...siiAliasAmount,
  ...siiBaseFields
};

const siiInvoiceFields: TicketBaiWsSiiReceivedInvoiceFields = {
  fecha: '20/11/2026',
  nombre_social: 'Example Supplier S.L.',
  nif: 'B01000012',
  num_factura: '0003',
  importe_total: 121,
  bases: [siiAliasBase]
};

const siiRectification: TicketBaiWsSiiReceivedInvoiceRectification = {
  rectificativa: true,
  num_factura_rectificada: '0001',
  fecha_rectificada: '20/11/2026'
};

const siiRectifiedInvoiceWithAlias: TicketBaiWsSiiReceivedInvoice = {
  ...siiInvoiceFields,
  ...siiRectification,
  serie_factura_rectificada: 'A'
};

const siiNonRectifiedInvoice: TicketBaiWsSiiReceivedInvoice = {
  ...siiInvoiceFields
};

const siiSubmitRequest: TicketBaiWsSubmitSiiReceivedInvoicesRequest = {
  sincrono: false,
  facturas: [siiInvoice]
};

const siiCancelInvoice: TicketBaiWsCancelSiiReceivedInvoice = {
  nif: siiInvoice.nif,
  num_factura: siiInvoice.num_factura,
  fecha: siiInvoice.fecha
};

const siiCancelRequest: TicketBaiWsCancelSiiReceivedInvoicesRequest = {
  sincrono: true,
  facturas: [siiCancelInvoice]
};

const siiIndividualResult: TicketBaiWsSiiReceivedInvoiceOperationResult = {
  serie: 'A',
  result: siiMutationResult,
  num_factura: '0001',
  nif: 'B01000012',
  id: 1,
  operacion: siiOperation,
  estado: siiStatus,
  csv: 'EXAMPLE-CSV',
  errores: [],
  avisos: []
};

const siiDiscardOperation: TicketBaiWsSiiMutationOperation =
  'descartada';

const siiDiscardedResult: TicketBaiWsSiiReceivedInvoiceOperationResult = {
  serie: 'A',
  num_factura: '0001',
  nif: 'B01000012',
  result: 'OK',
  id: null,
  operacion: siiDiscardOperation,
  errores: []
};

const siiFailedResult: TicketBaiWsSiiReceivedInvoiceOperationResult = {
  serie: 'A',
  num_factura: '0002',
  nif: 'B01000012',
  result: 'ERROR',
  id: null,
  operacion: null,
  errores: [siiError],
  avisos: []
};

const siiGeneralResponse: TicketBaiWsListSiiRecordsResponse = {
  result: 'OK',
  return: [siiIssuedRecord, siiReceivedRecord],
  msg: null
};

const siiIssuedResponse: TicketBaiWsListSiiIssuedInvoicesResponse = {
  result: 'OK',
  return: [siiIssuedRecord],
  msg: null
};

const siiReceivedResponse: TicketBaiWsListSiiReceivedInvoicesResponse = {
  result: 'OK',
  return: [siiReceivedRecord],
  msg: null
};

const siiSubmitResponse: TicketBaiWsSubmitSiiReceivedInvoicesResponse = {
  result: 'OK',
  return: [siiIndividualResult],
  msg: null
};

const siiCancelResponse: TicketBaiWsCancelSiiReceivedInvoicesResponse = {
  result: 'OK',
  return: [siiDiscardedResult],
  msg: null
};

const siiPartialResponse: TicketBaiWsSubmitSiiReceivedInvoicesResponse = {
  result: 'PARTIAL',
  return: [siiIndividualResult, siiFailedResult],
  msg: '1 invoice(s) with errors'
};

const siiGeneralPromise: Promise<TicketBaiWsListSiiRecordsResponse> =
  client.sii.list(siiGeneralFilters);

const siiIssuedBook: 'emitidas' = siiIssuedRecord.libro;
const siiReceivedBook: 'recibidas' = siiReceivedRecord.libro;

const siiIssuedPromise: Promise<TicketBaiWsListSiiIssuedInvoicesResponse> =
  client.sii.issuedInvoices.list(siiIssuedFilters);

const siiReceivedPromise: Promise<TicketBaiWsListSiiReceivedInvoicesResponse> =
  client.sii.receivedInvoices.list(siiReceivedFilters);

const siiSubmitPromise: Promise<TicketBaiWsSubmitSiiReceivedInvoicesResponse> =
  client.sii.receivedInvoices.submit(siiSubmitRequest);

const siiCancelPromise: Promise<TicketBaiWsCancelSiiReceivedInvoicesResponse> =
  client.sii.receivedInvoices.cancel(siiCancelRequest);

const siiWebhookStatus: TicketBaiWsSiiWebhookStatus = 'ERROR';

const siiWebhookError: TicketBaiWsWebhookSiiError = {
  codigo: 'EXAMPLE',
  descripcion: 'Example error'
};

const siiWebhookNotification: TicketBaiWsSiiSentWebhookNotification = {
  codigo_webhook: 'hook-01',
  nif: 'B01000012',
  evento: 'sii_envio',
  serie: 'A',
  numero: '0001',
  fecha_emision: '20/11/2026',
  estado: siiWebhookStatus,
  libro: 'emitidas',
  territorio: 'AEAT',
  nif_emisor: '',
  operacion: siiOperation,
  csv: '',
  errores: [siiWebhookError]
};

const siiReceivedWebhookNotification: TicketBaiWsSiiSentWebhookNotification = {
  ...siiWebhookNotification,
  libro: 'recibidas',
  territorio: 'GIPUZKOA',
  nif_emisor: 'B01000017'
};

const siiMappedNotification:
  TicketBaiWsWebhookNotificationByEvent['sii_envio'] =
    siiWebhookNotification;

const siiNotificationHeaders: TicketBaiWsWebhookNotificationHeaders = {
  'X-TbaiWs-Id': 'hook-01',
  'X-TbaiWs-Environment': 'test',
  'X-TbaiWs-Topic': 'sii_envio'
};

function processSiiNotification(
  notification: TicketBaiWsWebhookNotification
): void {
  if (notification.evento === 'sii_envio') {
    const status: TicketBaiWsSiiWebhookStatus = notification.estado;
    const libro: TicketBaiWsSiiBook = notification.libro;
    const territory: TicketBaiWsSiiTerritory = notification.territorio;
    const operation: TicketBaiWsSiiOperation = notification.operacion;
    const issuerNif: string = notification.nif_emisor;
    const csv: string = notification.csv;
    const errors: readonly TicketBaiWsSiiError[] = notification.errores;

    void status;
    void libro;
    void territory;
    void operation;
    void issuerNif;
    void csv;
    void errors;
  }
}

// @ts-expect-error REST SII statuses do not include OK.
const invalidSiiStatus: TicketBaiWsSiiStatus = 'OK';

// @ts-expect-error SII webhook statuses do not include CORRECTO.
const invalidSiiWebhookStatus: TicketBaiWsSiiWebhookStatus = 'CORRECTO';

// @ts-expect-error Unsupported SII book.
const invalidSiiBook: TicketBaiWsSiiBook = 'other';

// @ts-expect-error Unsupported SII operation.
const invalidSiiOperation: TicketBaiWsSiiOperation = 'delete';

// @ts-expect-error SII VAT regime codes must be strings.
const invalidSiiInvoiceRegime: TicketBaiWsSiiReceivedInvoice = { ...siiInvoice, regimen_iva: 1 };

// @ts-expect-error Received invoices require tax bases.
const invalidSiiInvoice: TicketBaiWsSiiReceivedInvoice = { fecha: '20/11/2026', nombre_social: 'Example', nif: 'B01000012', num_factura: '0001', importe_total: 121 };

// @ts-expect-error Cancellation requires the invoice issue date.
const invalidSiiCancelInvoice: TicketBaiWsCancelSiiReceivedInvoice = { nif: 'B01000012', num_factura: '0001' };

// @ts-expect-error A submission requires the facturas property.
const invalidSiiSubmitRequest: TicketBaiWsSubmitSiiReceivedInvoicesRequest = { sincrono: true };

// @ts-expect-error The SII notification does not define SPFE locator fields.
const invalidSiiWebhookLocator = siiWebhookNotification.localizador;

// @ts-expect-error SII webhook CSV values cannot be null.
const invalidSiiWebhookCsv: TicketBaiWsSiiSentWebhookNotification = { ...siiWebhookNotification, csv: null };

// @ts-expect-error SII webhook errors cannot be undefined.
const invalidSiiWebhookErrors: TicketBaiWsSiiSentWebhookNotification = { ...siiWebhookNotification, errores: undefined };

// @ts-expect-error The SII webhook territory is required.
const invalidSiiWebhookTerritory: TicketBaiWsSiiSentWebhookNotification = { ...siiWebhookNotification, territorio: undefined };

// @ts-expect-error The invoice book is required.
const invalidSiiWebhookBook: TicketBaiWsSiiSentWebhookNotification = { ...siiWebhookNotification, libro: undefined };

// @ts-expect-error The supplier NIF is required, even for issued invoices.
const invalidSiiWebhookIssuer: TicketBaiWsSiiSentWebhookNotification = { ...siiWebhookNotification, nif_emisor: undefined };

// @ts-expect-error The SII webhook operation is required.
const invalidSiiWebhookWithoutOperation: TicketBaiWsSiiSentWebhookNotification = { ...siiWebhookNotification, operacion: undefined };

// @ts-expect-error Discarding does not generate an SII submission notification.
const invalidSiiWebhookOperation: TicketBaiWsSiiSentWebhookNotification = { ...siiWebhookNotification, operacion: 'descartada' };

// @ts-expect-error Temporary states are not reported by SII webhooks.
const invalidSiiWebhookTemporaryStatus: TicketBaiWsSiiSentWebhookNotification = { ...siiWebhookNotification, estado: 'ERROR_TEMPORAL' };

// @ts-expect-error SII webhook errors require a description.
const invalidSiiWebhookErrorDescription: TicketBaiWsWebhookSiiError = { codigo: '1104' };

// @ts-expect-error SII webhook errors require an error code.
const invalidSiiWebhookErrorCode: TicketBaiWsWebhookSiiError = { descripcion: 'Invalid invoice identifier' };

// @ts-expect-error A tax base requires an amount.
const invalidSiiBaseWithoutAmount: TicketBaiWsSiiReceivedInvoiceBase = { tipo_iva: 21 };

// @ts-expect-error A tax base requires a VAT rate.
const invalidSiiBaseWithoutVat: TicketBaiWsSiiReceivedInvoiceBase = { importe: 100 };

// @ts-expect-error A rectifying invoice requires the original invoice date.
const invalidSiiRectificationWithoutDate: TicketBaiWsSiiReceivedInvoice = { ...siiInvoiceFields, rectificativa: true, num_factura_rectificada: '0001' };

// @ts-expect-error A rectifying invoice requires the original invoice number.
const invalidSiiRectificationWithoutNumber: TicketBaiWsSiiReceivedInvoice = { ...siiInvoiceFields, rectificativa: true, fecha_rectificada: '20/11/2026' };

// @ts-expect-error SII record CSV values cannot be null.
const invalidSiiRecordCsv: TicketBaiWsSiiRecord = { ...siiRecord, csv: null };

// @ts-expect-error Bizkaia uses LROE instead of SII.
const invalidSiiTerritory: TicketBaiWsSiiTerritory = 'BIZKAIA';

// @ts-expect-error Discarding is not a submission queue operation.
const invalidSiiRecordOperation: TicketBaiWsSiiOperation = 'descartada';

// @ts-expect-error Structured SII errors require a description.
const invalidSiiError: TicketBaiWsSiiError = { codigo: 'DATOS' };

// @ts-expect-error An individual result requires an explicit id.
const invalidSiiMutationWithoutId: TicketBaiWsSiiReceivedInvoiceOperationResult = { serie: 'A', num_factura: '0001', nif: 'B01000012', result: 'OK', operacion: 'alta', errores: [] };

// @ts-expect-error General SII queries do not support nif_emisor.
const invalidSiiGeneralFilters: TicketBaiWsListSiiRecordsRequest = { nif_emisor: 'B01000012' };

// @ts-expect-error Issued invoice queries always select emitidas.
const invalidSiiIssuedFilters: TicketBaiWsListSiiIssuedInvoicesRequest = { libro: 'recibidas' };

// @ts-expect-error Received invoice queries do not accept a book filter.
const invalidSiiReceivedFilters: TicketBaiWsListSiiReceivedInvoicesRequest = { libro: 'emitidas' };

// @ts-expect-error Pagination offsets must be numeric.
const invalidSiiOffset: TicketBaiWsSiiListFilters = { offset: '100' };

// @ts-expect-error A received record cannot be assigned to an issued record.
const invalidSiiIssuedRecord: TicketBaiWsSiiIssuedInvoiceRecord = siiReceivedRecord;

// @ts-expect-error An issued record cannot be assigned to a received record.
const invalidSiiReceivedRecord: TicketBaiWsSiiReceivedInvoiceRecord = siiIssuedRecord;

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
void siiDocumentType;
void siiRectifiedInvoice;
void siiIssuedResponse;
void siiReceivedResponse;
void siiSubmitResponse;
void siiCancelResponse;
void siiIssuedPromise;
void siiReceivedPromise;
void siiSubmitPromise;
void siiCancelPromise;
void siiMappedNotification;
void siiNotificationHeaders;
void processSiiNotification;
void invalidSiiStatus;
void invalidSiiWebhookStatus;
void invalidSiiBook;
void invalidSiiOperation;
void invalidSiiInvoiceRegime;
void invalidSiiInvoice;
void invalidSiiCancelInvoice;
void invalidSiiSubmitRequest;
void invalidSiiWebhookLocator;
void siiRectifiedInvoiceWithAlias;
void siiNonRectifiedInvoice;
void siiPartialResponse;
void invalidSiiBaseWithoutAmount;
void invalidSiiBaseWithoutVat;
void invalidSiiRectificationWithoutDate;
void invalidSiiRectificationWithoutNumber;
void invalidSiiRecordCsv;
void invalidSiiTerritory;
void invalidSiiRecordOperation;
void invalidSiiError;
void invalidSiiMutationWithoutId;
void siiGeneralResponse;
void siiGeneralPromise;
void siiIssuedBook;
void siiReceivedBook;
void invalidSiiGeneralFilters;
void invalidSiiIssuedFilters;
void invalidSiiReceivedFilters;
void invalidSiiOffset;
void invalidSiiIssuedRecord;
void invalidSiiReceivedRecord;
void siiReceivedWebhookNotification;
void invalidSiiWebhookCsv;
void invalidSiiWebhookErrors;
void invalidSiiWebhookTerritory;
void invalidSiiWebhookBook;
void invalidSiiWebhookIssuer;
void invalidSiiWebhookWithoutOperation;
void invalidSiiWebhookOperation;
void invalidSiiWebhookTemporaryStatus;
void invalidSiiWebhookErrorDescription;
void invalidSiiWebhookErrorCode;
void companiesResponse;
void companySii;
void companySpfe;
void companyCreatePromise;
void companyUpdatePromise;
void companiesPromise;
void omittedSii;
void omittedSpfe;
void invalidCompanyWithoutSii;
void invalidCompanyWithoutSpfe;
void cancelCollectionsPromise;
void cancelPaymentsPromise;
void invalidCancelCollectionWithoutType;
void invalidCancelCollectionWithoutNumber;
void invalidCancelCollectionWithoutInvoiceDate;
void invalidCancelCollectionWithoutOperationDate;
void invalidCancelCollectionWithoutIncomeType;
void invalidCancelCollectionWithoutLine;
void invalidCancelPaymentWithoutType;
void invalidCancelPaymentWithoutNif;
void invalidCancelPaymentWithoutNumber;
void invalidCancelPaymentWithoutInvoiceDate;
void invalidCancelPaymentWithoutOperationDate;
void invalidCancelPaymentWithoutConcept;
void invalidCancelPaymentWithoutLine;
void invalidCancelPaymentIncomeType;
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
