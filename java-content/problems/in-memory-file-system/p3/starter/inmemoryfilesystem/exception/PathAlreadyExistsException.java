package inmemoryfilesystem.exception;

/** Thrown when a move or a rename would land on a name that is already taken. */
public final class PathAlreadyExistsException extends RuntimeException {
    public PathAlreadyExistsException(String path) {
        super("Already exists: " + path);
    }
}
