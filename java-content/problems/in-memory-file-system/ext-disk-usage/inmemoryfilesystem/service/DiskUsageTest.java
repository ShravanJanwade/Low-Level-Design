package inmemoryfilesystem.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import inmemoryfilesystem.exception.PermissionDeniedException;
import inmemoryfilesystem.model.Permission;
import java.util.Set;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("FileSystem: total size")
class DiskUsageTest {
    private final FileSystem fs = new FileSystem();

    @BeforeEach
    void buildTree() {
        fs.mkdir("/docs/drafts");
        fs.writeFile("/docs/todo.txt", "buy beans");
        fs.writeFile("/docs/drafts/plan.md", "open a second cafe");
    }

    @Test
    @DisplayName("a directory's size is the sum of every file below it")
    void directorySize() {
        assertEquals(27, fs.totalSize("/docs"));
        assertEquals(18, fs.totalSize("/docs/drafts"));
    }

    @Test
    @DisplayName("a file's total size is its own size")
    void fileSize() {
        assertEquals(9, fs.totalSize("/docs/todo.txt"));
    }

    @Test
    @DisplayName("directories that cannot be listed are left out of the total")
    void skipsUnreadable() {
        fs.setPermissions("/docs/drafts", Set.of(Permission.WRITE));

        assertEquals(9, fs.totalSize("/docs"));
        assertThrows(PermissionDeniedException.class, () -> fs.totalSize("/docs/drafts"));
    }
}
