package paymentflow.model;

/** Where a payment stands, as callers see it. */
public enum PaymentStatus {
    AUTHORIZED,
    DECLINED,
    CAPTURED,
    REFUNDED
}
