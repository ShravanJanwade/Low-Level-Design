package dailygrind.transfers;

import static org.junit.jupiter.api.Assertions.assertFalse;

import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.util.concurrent.locks.Lock;
import java.util.concurrent.locks.ReadWriteLock;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class TransferDesignTest {
    @Test
    @DisplayName("CardTransfers keeps no lock of its own, so a transfer locks only its two cards")
    void noSharedLockField() {
        for (Field field : CardTransfers.class.getDeclaredFields()) {
            Class<?> type = field.getType();
            boolean lockLike =
                    type == Object.class
                            || Lock.class.isAssignableFrom(type)
                            || ReadWriteLock.class.isAssignableFrom(type);
            assertFalse(
                    lockLike,
                    field.getName() + " looks like one lock for every transfer; lock the two cards instead");
        }
    }

    @Test
    @DisplayName("CardTransfers.transfer is not a synchronized method")
    void transferIsNotSynchronized() throws NoSuchMethodException {
        Method transfer =
                CardTransfers.class.getMethod("transfer", GiftCard.class, GiftCard.class, long.class);

        assertFalse(
                Modifier.isSynchronized(transfer.getModifiers()),
                "a synchronized transfer() makes every transfer wait for every other one");
    }
}
