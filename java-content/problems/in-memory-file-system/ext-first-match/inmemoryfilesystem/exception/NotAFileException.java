package inmemoryfilesystem.exception;

/** Thrown when a path has to name a file but names a directory. */
public final class NotAFileException extends RuntimeException {
    public NotAFileException(String path) {
        super("Not a file: " + path);
    }
}
