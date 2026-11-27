package paymentflow.thirdparty;

/** AcmePay's answer to every call: a status such as APPROVED, DECLINED or OK, a hold id and a message. Leave this file as it is. */
public record AcmeResponse(String status, String holdId, String message) {}
