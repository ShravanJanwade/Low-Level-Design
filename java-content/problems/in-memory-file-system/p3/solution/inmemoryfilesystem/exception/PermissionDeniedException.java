package inmemoryfilesystem.exception;

import inmemoryfilesystem.model.Permission;

/** Thrown when a file or directory does not allow what a call needs to do with it. */
public final class PermissionDeniedException extends RuntimeException {
    public PermissionDeniedException(String path, Permission needed) {
        super("Permission denied: " + path + " needs " + needed);
    }
}
