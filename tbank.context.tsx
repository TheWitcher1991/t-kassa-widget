interface TBankContextValue {
	tbank: Nullable<TBank.PaymentIntegrationSdk>
	isReady: boolean
}

export const TBankContext = createContext<Nullable<TBankContextValue>>(null)

export function TBankProvider({ children }: PropsWithChildren) {
	const [tbank, setTBank] =
		useState<Nullable<TBank.PaymentIntegrationSdk>>(null)
	const [isReady, setIsReady] = useState<boolean>(false)

	useEffect(() => {
		const init = async () => {
			if (TBankService.isReady) {
				setTBank(TBankService.tbank)
				setIsReady(true)
				return
			}

			try {
				await loadAsyncDynamicScript({
					id: TBankService.TBANK_RUNTIME_ID,
					src: `${TBankService.TBANK_RUNTIME_URL}?v=${TBankService.TBANK_RUNTIME_VERSION}`,
				})
				setTBank(TBankService.tbank)
				setIsReady(true)
			} catch {
				setTBank(null)
				setIsReady(false)
			}
		}

		init()

		return () => {
			TBankService.destroy()
			setTBank(null)
			setIsReady(false)
		}
	}, [])

	const value = useMemo(
		() => ({
			tbank,
			isReady,
		}),
		[tbank, isReady],
	)

	return <TBankContext value={value}>{children}</TBankContext>
}

export const useTBank = (): TBankContextValue => {
	const context = useContext(TBankContext)
	if (!context) {
		throw new Error('useYandex must be used within a TBankProvider')
	}
	return context
}
