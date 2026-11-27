package inmemoryfilesystem.model;

/**
 * One entry in the tree: a directory or a file. A node never stores its own name, which lives in
 * its parent directory, so renaming or moving it never has to touch the node.
 */
public abstract sealed class Node permits Directory, File {}
