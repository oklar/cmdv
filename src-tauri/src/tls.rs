//! TLS for every HTTPS connection the app makes: the API clients and the updater all use rustls's
//! process-wide crypto provider when one is installed.

/// Installs aws-lc-rs as rustls's process-wide provider. It offers the hybrid post-quantum key
/// exchange X25519MLKEM768 first. Without it, reqwest and the updater fall back to `ring`, which
/// has no ML-KEM. Call it before anything builds an HTTPS client.
pub fn install_crypto_provider() {
    // Errs only when a provider is already installed.
    let _ = rustls::crypto::aws_lc_rs::default_provider().install_default();
}

#[cfg(test)]
mod tests {
    use rustls::crypto::CryptoProvider;
    use rustls::NamedGroup;

    #[test]
    fn installed_provider_prefers_post_quantum_key_exchange() {
        super::install_crypto_provider();

        let provider = CryptoProvider::get_default().expect("a provider is installed");
        assert_eq!(provider.kx_groups[0].name(), NamedGroup::X25519MLKEM768);
    }
}
