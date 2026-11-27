package inmemoryfilesystem.model;

/**
 * What a node allows. READ lets you read a file or list a directory; WRITE lets you change a
 * file's content or a directory's entries.
 */
public enum Permission {
    READ,
    WRITE
}
