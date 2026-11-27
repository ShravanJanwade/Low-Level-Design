package coatcheck.service;

/** Thrown when a guest arrives and every hook already holds a coat. */
public final class NoFreeHookException extends RuntimeException {
    public NoFreeHookException(int hooks) {
        super("all " + hooks + " hooks are taken");
    }
}
