package digitalwallet.service;

import static digitalwallet.spec.TransactionSpecs.transfers;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import digitalwallet.ManualClock;
import digitalwallet.exception.IdempotencyKeyReusedException;
import digitalwallet.exception.InsufficientFundsException;
import digitalwallet.model.Transfer;
import digitalwallet.repository.InMemoryTransactionLog;
import java.time.Duration;
import java.time.Instant;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Wallet, retries with an idempotency key, hidden cases")
class IdempotentRetryHiddenTest {
    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
    private final Wallet wallet = new Wallet(new InMemoryTransactionLog(), clock);
    private String ana;
    private String ben;
    private String cy;

    @BeforeEach
    void threeAccounts() {
        ana = wallet.openAccount("Ana");
        ben = wallet.openAccount("Ben");
        cy = wallet.openAccount("Cy");
        wallet.addMoney(ana, 1_000);
    }

    @Test
    @DisplayName("a refused transfer is not remembered, so its retry goes through once the money is there")
    void refusedTransferCanBeRetried() {
        assertThrows(InsufficientFundsException.class, () -> wallet.transfer("pay-1", ana, ben, 1_500));
        wallet.addMoney(ana, 1_000);

        Transfer retry = wallet.transfer("pay-1", ana, ben, 1_500);

        assertEquals(1_500, retry.amountCents());
        assertEquals(500, wallet.balance(ana));
    }

    @Test
    @DisplayName("a retried transfer appears once in the history")
    void retryLoggedOnce() {
        wallet.transfer("pay-1", ana, ben, 400);
        wallet.transfer("pay-1", ana, ben, 400);
        wallet.transfer("pay-1", ana, ben, 400);

        assertEquals(1, wallet.history(ana, transfers()).size());
    }

    @Test
    @DisplayName("a retry later in the day still gets the first transfer, with its first time")
    void retryKeepsTheFirstTime() {
        Transfer first = wallet.transfer("pay-1", ana, ben, 400);
        clock.advance(Duration.ofHours(3));

        Transfer retry = wallet.transfer("pay-1", ana, ben, 400);

        assertEquals(first.time(), retry.time());
        assertEquals(first.id(), retry.id());
    }

    @Test
    @DisplayName("a key is refused for a transfer to a different account")
    void differentReceiver() {
        wallet.transfer("pay-1", ana, ben, 400);

        assertThrows(IdempotencyKeyReusedException.class, () -> wallet.transfer("pay-1", ana, cy, 400));
        assertEquals(0, wallet.balance(cy));
    }

    @Test
    @DisplayName("an idempotency key must not be blank")
    void blankKey() {
        assertThrows(IllegalArgumentException.class, () -> wallet.transfer(" ", ana, ben, 400));
        assertThrows(IllegalArgumentException.class, () -> wallet.transfer(null, ana, ben, 400));
        assertEquals(1_000, wallet.balance(ana));
    }

    @Test
    @DisplayName("a transfer without a key is never treated as a retry")
    void noKeyNoRetry() {
        wallet.transfer(ana, ben, 300);
        wallet.transfer(ana, ben, 300);

        assertEquals(400, wallet.balance(ana));
    }
}
