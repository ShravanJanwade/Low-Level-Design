package inmemoryfilesystem.model;

import java.util.EnumSet;
import java.util.Objects;
import java.util.Set;

/**
 * One entry in the tree: a directory or a file. A node never stores its own name, which lives in
 * its parent directory, so renaming or moving it never has to touch the node.
 */
public abstract sealed class Node permits Directory, File {
    private final Set<Permission> permissions = EnumSet.allOf(Permission.class);

    /** Calls the visitor's method for this kind of node, with the path the walk reached it by. */
    public abstract void accept(Path path, NodeVisitor visitor);

    public boolean allows(Permission permission) {
        return permissions.contains(permission);
    }

    /** Replaces this node's permissions; an empty set allows nothing. */
    public void setPermissions(Set<Permission> allowed) {
        Objects.requireNonNull(allowed, "permissions");
        permissions.clear();
        permissions.addAll(allowed);
    }
}
