package inmemoryfilesystem.model;

/** One operation over the tree, with a visit method for each kind of node. */
public interface NodeVisitor {
    void visitFile(Path path, File file);

    /** Visits a directory before its entries; returns false to skip them. */
    boolean visitDirectory(Path path, Directory directory);
}
