package inmemoryfilesystem.exception;

/** Thrown when nothing exists at a path that a call needs. */
public final class NoSuchPathException extends RuntimeException {
    public NoSuchPathException(String path) {
        super("No such file or directory: " + path);
    }
}
