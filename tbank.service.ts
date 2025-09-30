export class TBankService {
	public static readonly TBANK_RUNTIME_ID = 'tbank.tkassa'
	public static readonly TBANK_RUNTIME_URL =
		'https://integrationjs.tbank.ru/integration.js'
	public static readonly TBANK_RUNTIME_VERSION = '1.0.0'

	static get isReady() {
		return TBankService.tbank !== null
	}

	static get tbank() {
		return window.PaymentIntegration ?? null
	}

	static destroy() {
		const s = document.getElementById(TBankService.TBANK_RUNTIME_ID)
		s?.remove()
	}
}
