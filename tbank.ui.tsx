interface TKassaWidgetProps {
	terminalKey: TBank.IntegrationInitConfig['terminalKey']
	widgetTypes?: TBank.WidgetType[]
	featureType?: 'iframe' | 'payment'
	widgetDisplayParams?: TBank.WidgetDisplayParams
	onPaymentStart: TBank.PaymentStartCallback
	onDeepLinkRedirect?: TBank.PaymentIntegrationConfig['router']['deepLinkRedirectCallback']
	onRedirect?: TBank.PaymentIntegrationConfig['router']['redirectCallback']
	onStatusChanged?: TBank.PaymentIntegrationConfig['status']['changedCallback']
	onFail?: (error) => void
	onSuccess?: () => void
	containerStyle?: CSSProperties
	containerClassName?: string
}

export const TKassaWidget = ({
	terminalKey,
	widgetTypes = [],
	featureType = 'iframe',
	onPaymentStart,
	onFail,
	widgetDisplayParams,
	onDeepLinkRedirect,
	onRedirect,
	onStatusChanged,
	onSuccess,
	containerStyle,
	containerClassName,
}: TKassaWidgetProps) => {
	const ref = useRef<HTMLDivElement>(null)
	const { tbank, isReady } = useTBank()

	const tBankConfig: TBank.IntegrationInitConfig = useMemo(
		() => ({
			terminalKey: terminalKey,
			product: 'eacq',
			features: {
				payment: {},
				iframe: {},
			},
		}),
		[terminalKey],
	)

	useEffect(() => {
		if (!isReady) return

		const initIntegration = async () => {
			try {
				await tbank.init(tBankConfig).then(async integration => {
					const MAIN_INTEGRATION_NAME = `t-kassa-integration-${featureType}-${Date.now()}`
					const MAIN_INTEGRATION_CONFIG:
						| TBank.IframeIntegrationConfig
						| TBank.PaymentIntegrationConfig = {
						router: {
							deepLinkRedirectCallback: onDeepLinkRedirect,
							redirectCallback: onRedirect,
						},
						status: {
							changedCallback: onStatusChanged,
						},
					}

					if (featureType === 'payment') {
						const mainPaymentIntegration =
							await integration.payments.create(
								MAIN_INTEGRATION_NAME,
								MAIN_INTEGRATION_CONFIG,
							)

						await mainPaymentIntegration.mount(ref.current)

						await integration.payments.setPaymentStartCallback(
							onPaymentStart,
						)

						await mainPaymentIntegration.updateWidgetTypes(
							widgetTypes,
						)

						await mainPaymentIntegration.updateDisplayParams(
							widgetDisplayParams,
						)
					} else if (featureType === 'iframe') {
						const mainPaymentIntegration =
							await integration.iframe.create(
								MAIN_INTEGRATION_NAME,
								MAIN_INTEGRATION_CONFIG,
							)

						const paymentUrl = await onPaymentStart()

						await mainPaymentIntegration.mount(
							ref.current,
							paymentUrl,
						)
					} else {
						throw new Error('Invalid feature type')
					}

					onSuccess?.()
				})
			} catch (error) {
				onFail?.(error)
				console.error('Failed to initialize TBank integration', error)
			}
		}

		initIntegration().then().catch()
	}, [
		isReady,
		tbank,
		featureType,
		onPaymentStart,
		onFail,
		widgetTypes,
		widgetDisplayParams,
		onDeepLinkRedirect,
		onRedirect,
		onStatusChanged,
		onSuccess,
	])

	return (
		<div
			id='t-kassa-widget'
			ref={ref}
			className={containerClassName}
			style={containerStyle}
		></div>
	)
}