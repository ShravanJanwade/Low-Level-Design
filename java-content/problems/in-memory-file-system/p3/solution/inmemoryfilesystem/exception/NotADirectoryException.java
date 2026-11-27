package inmemoryfilesystem.exception;

/** Thrown when a path has to name a directory, or run through one, but names a file. */
public final class NotADirectoryException extends RuntimeException {
    public NotADirectoryException(String path) {
        super("Not a directory: " + path);
    }
}
