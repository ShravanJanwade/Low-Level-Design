package dailygrind.cards;

import java.util.concurrent.locks.ReentrantLock;

/** The one place that locks two gift cards: always the lower card number first. */
final class CardLocks {
    private CardLocks() {}

    /** Runs the action while holding both cards' locks, taken in card-number order. */
    static void withBoth(GiftCard a, GiftCard b, Runnable action) {
        ReentrantLock first = (a.number() < b.number() ? a : b).lock();
        ReentrantLock second = (a.number() < b.number() ? b : a).lock();
        first.lock();
        try {
            second.lock();
            try {
                action.run();
            } finally {
                second.unlock();
            }
        } finally {
            first.unlock();
        }
    }
}
