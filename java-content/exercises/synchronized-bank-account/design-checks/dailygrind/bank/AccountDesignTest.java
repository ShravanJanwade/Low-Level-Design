package dailygrind.bank;

import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.locks.Lock;
import java.util.function.Consumer;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class AccountDesignTest {
    private static final AuditTrail QUIET = change -> {};

    @Test
    @DisplayName("deposit, withdraw, balanceCents and statement each wait while another thread holds the account's lock")
    void everyMethodTakesTheLock() throws Exception {
        Map<String, Consumer<BankAccount>> calls = new LinkedHashMap<>();
        calls.put("deposit", account -> account.deposit(100));
        calls.put("withdraw", account -> account.withdraw(100));
        calls.put("balanceCents", BankAccount::balanceCents);
        calls.put("statement", BankAccount::statement);
        for (Map.Entry<String, Consumer<BankAccount>> call : calls.entrySet()) {
            assertTrue(
                    waitsForTheLock(call.getValue()),
                    call.getKey() + "() ran while another thread held the account's lock. Guard it with"
                            + " the same lock as the other methods: synchronized on the account, or one"
                            + " private final lock object.");
        }
    }

    @Test
    @DisplayName("BankAccount keeps every field private")
    void fieldsArePrivate() {
        for (Field field : BankAccount.class.getDeclaredFields()) {
            assertTrue(Modifier.isPrivate(field.getModifiers()), field.getName() + " should be private");
        }
    }

    /** True if the call waits while this thread holds the account's lock, whichever lock it uses. */
    private static boolean waitsForTheLock(Consumer<BankAccount> call) throws Exception {
        List<Field> lockFields = lockFields();
        for (int i = 0; i <= lockFields.size(); i++) {
            BankAccount account = new BankAccount(1_000, QUIET);
            Object lock = i < lockFields.size() ? lockFields.get(i).get(account) : account;
            if (waitsWhileHeld(account, lock, call)) {
                return true;
            }
        }
        return false;
    }

    /** Instance fields that could be the account's lock: a plain Object or a Lock. */
    private static List<Field> lockFields() {
        List<Field> fields = new ArrayList<>();
        for (Field field : BankAccount.class.getDeclaredFields()) {
            boolean couldLock =
                    field.getType() == Object.class || Lock.class.isAssignableFrom(field.getType());
            if (couldLock && !Modifier.isStatic(field.getModifiers())) {
                field.setAccessible(true);
                fields.add(field);
            }
        }
        return fields;
    }

    private static boolean waitsWhileHeld(BankAccount account, Object lock, Consumer<BankAccount> call)
            throws InterruptedException {
        Thread caller = new Thread(() -> call.accept(account));
        caller.setDaemon(true);
        boolean waited;
        if (lock instanceof Lock) {
            Lock explicit = (Lock) lock;
            explicit.lock();
            try {
                waited = startAndWatch(caller);
            } finally {
                explicit.unlock();
            }
        } else {
            synchronized (lock) {
                waited = startAndWatch(caller);
            }
        }
        caller.join(5_000);
        return waited;
    }

    /** Starts the caller and reports whether it ends up waiting instead of finishing. */
    private static boolean startAndWatch(Thread caller) throws InterruptedException {
        caller.start();
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
        while (caller.isAlive() && !waiting(caller) && System.nanoTime() < deadline) {
            Thread.sleep(1);
        }
        return waiting(caller);
    }

    private static boolean waiting(Thread thread) {
        Thread.State state = thread.getState();
        return state == Thread.State.BLOCKED
                || state == Thread.State.WAITING
                || state == Thread.State.TIMED_WAITING;
    }
}
