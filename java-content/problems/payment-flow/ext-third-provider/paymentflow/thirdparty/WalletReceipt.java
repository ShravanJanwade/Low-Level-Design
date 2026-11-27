package paymentflow.thirdparty;

/** Demo Wallet's answer to every call: whether it worked, the authorization id and an error code. */
public record WalletReceipt(boolean ok, String authorizationId, String errorCode) {}
