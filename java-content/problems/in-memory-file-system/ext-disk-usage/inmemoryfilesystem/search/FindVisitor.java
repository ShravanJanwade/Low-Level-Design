package inmemoryfilesystem.search;

import inmemoryfilesystem.model.Directory;
import inmemoryfilesystem.model.File;
import inmemoryfilesystem.model.NodeVisitor;
import inmemoryfilesystem.model.Path;
import inmemoryfilesystem.model.Permission;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** Collects the paths of the files a filter matches, in the order the walk reaches them. */
public final class FindVisitor implements NodeVisitor {
    private final FileFilter filter;
    private final List<String> matches = new ArrayList<>();

    public FindVisitor(FileFilter filter) {
        this.filter = Objects.requireNonNull(filter, "filter");
    }

    @Override
    public void visitFile(Path path, File file) {
        String text = path.toString();
        if (filter.matches(new FileInfo(text, file.size()))) {
            matches.add(text);
        }
    }

    /** A directory that cannot be listed is skipped, with everything inside it. */
    @Override
    public boolean visitDirectory(Path path, Directory directory) {
        return directory.allows(Permission.READ);
    }

    /** The matching paths found so far. */
    public List<String> matches() {
        return List.copyOf(matches);
    }
}
