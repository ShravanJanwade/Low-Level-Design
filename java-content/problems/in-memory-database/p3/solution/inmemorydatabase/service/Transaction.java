package inmemorydatabase.service;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Objects;

/** The open transaction's undo log: one undo step per change, run newest first on rollback. */
final class Transaction {
    private final Deque<Runnable> undoSteps = new ArrayDeque<>();

    /** Remembers how to undo one change that has just been made. */
    void onRollback(Runnable undoStep) {
        undoSteps.push(Objects.requireNonNull(undoStep, "undoStep"));
    }

    /** Undoes every remembered change, newest first, so each step sees the state it expects. */
    void rollback() {
        while (!undoSteps.isEmpty()) {
            undoSteps.pop().run();
        }
    }
}
