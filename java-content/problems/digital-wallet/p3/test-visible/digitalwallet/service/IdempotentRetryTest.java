package digitalwallet.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import digitalwallet.ManualClock;
import digitalwallet.exception.IdempotencyKeyReusedException;
import digitalwallet.model.Transfer;
import digitalwallet.repository.InMemoryTransactionLog;
import java.time.Instant;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Wallet, retries with an idempotency key")
class IdempotentRetryTest {
    private final Wallet wallet = new Wallet(new InMemoryTransactionLog(), new ManualClock(Instant.parse("2026-03-02T09:00:00Z")));
    private String ana;
    private String ben;

    @BeforeEach
    void twoAccounts() {
        ana = wallet.openAccount("Ana");
        ben = wallet.openAccount("Ben");
        wallet.addMoney(ana, 10_000);
    }

    @Test
    @DisplayName("a retry with the same key returns the first transfer and moves no more money")
    void retryReturnsTheFirstTransfer() {
        Transfer first = wallet.transfer("pay-1", ana, ben, 2_500);

        Transfer retry = wallet.transfer("pay-1", ana, ben, 2_500);

        assertEquals(first, retry);
        assertEquals(7_500, wallet.balance(ana));
        assertEquals(2_500, wallet.balance(ben));
    }

    @Test
    @DisplayName("a key that already made one transfer is refused for a different one, and nothing changes")
    void keyReusedForAnotherTransfer() {
        wallet.transfer("pay-1", ana, ben, 2_500);

        assertThrows(IdempotencyKeyReusedException.class, () -> wallet.transfer("pay-1", ana, ben, 3_000));
        assertEquals(7_500, wallet.balance(ana));
        assertEquals(2_500, wallet.balance(ben));
    }

    @Test
    @DisplayName("transfers with different keys are different transfers")
    void differentKeys() {
        Transfer first = wallet.transfer("pay-1", ana, ben, 1_000);
        Transfer second = wallet.transfer("pay-2", ana, ben, 1_000);

        assertNotEquals(first.id(), second.id());
        assertEquals(8_000, wallet.balance(ana));
    }
}
