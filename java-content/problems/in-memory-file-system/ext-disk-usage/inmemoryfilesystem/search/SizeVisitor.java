package inmemoryfilesystem.search;

import inmemoryfilesystem.model.Directory;
import inmemoryfilesystem.model.File;
import inmemoryfilesystem.model.NodeVisitor;
import inmemoryfilesystem.model.Path;
import inmemoryfilesystem.model.Permission;

/** Adds up the sizes of the files it visits, skipping directories that cannot be listed, like du. */
public final class SizeVisitor implements NodeVisitor {
    private long totalBytes;

    @Override
    public void visitFile(Path path, File file) {
        totalBytes += file.size();
    }

    @Override
    public boolean visitDirectory(Path path, Directory directory) {
        return directory.allows(Permission.READ);
    }

    public long totalBytes() {
        return totalBytes;
    }
}
