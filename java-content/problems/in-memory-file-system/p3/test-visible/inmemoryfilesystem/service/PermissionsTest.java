package inmemoryfilesystem.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import inmemoryfilesystem.exception.PermissionDeniedException;
import inmemoryfilesystem.model.Permission;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("FileSystem: permissions")
class PermissionsTest {
    private static final Set<Permission> READ_ONLY = Set.of(Permission.READ);
    private static final Set<Permission> WRITE_ONLY = Set.of(Permission.WRITE);

    private final FileSystem fs = new FileSystem();

    @BeforeEach
    void buildTree() {
        fs.mkdir("/docs/private");
        fs.mkdir("/archive");
        fs.writeFile("/docs/todo.txt", "buy beans");
        fs.writeFile("/docs/private/diary.txt", "dear diary");
    }

    @Test
    @DisplayName("a file without READ cannot be read")
    void unreadableFile() {
        fs.setPermissions("/docs/todo.txt", WRITE_ONLY);

        assertThrows(PermissionDeniedException.class, () -> fs.readFile("/docs/todo.txt"));
    }

    @Test
    @DisplayName("a file without WRITE cannot be overwritten, and keeps its content")
    void readOnlyFile() {
        fs.setPermissions("/docs/todo.txt", READ_ONLY);

        assertThrows(PermissionDeniedException.class, () -> fs.writeFile("/docs/todo.txt", "buy milk"));
        assertEquals("buy beans", fs.readFile("/docs/todo.txt"));
    }

    @Test
    @DisplayName("a directory without WRITE refuses new files and new directories")
    void readOnlyDirectory() {
        fs.setPermissions("/docs", READ_ONLY);

        assertThrows(PermissionDeniedException.class, () -> fs.writeFile("/docs/new.txt", "hello"));
        assertThrows(PermissionDeniedException.class, () -> fs.mkdir("/docs/photos"));
        assertEquals(List.of("private", "todo.txt"), fs.ls("/docs"));
    }

    @Test
    @DisplayName("a directory without READ cannot be listed")
    void unlistableDirectory() {
        fs.setPermissions("/docs/private", WRITE_ONLY);

        assertThrows(PermissionDeniedException.class, () -> fs.ls("/docs/private"));
    }

    @Test
    @DisplayName("find skips directories without READ, and everything inside them")
    void findSkipsUnreadable() {
        fs.setPermissions("/docs/private", WRITE_ONLY);

        assertEquals(List.of("/docs/todo.txt"), fs.find("/", file -> true));
    }

    @Test
    @DisplayName("moving out of a directory without WRITE is refused, and nothing moves")
    void moveNeedsWriteOnTheSource() {
        fs.setPermissions("/docs", READ_ONLY);

        assertThrows(PermissionDeniedException.class, () -> fs.move("/docs/todo.txt", "/archive/todo.txt"));
        assertEquals(List.of("private", "todo.txt"), fs.ls("/docs"));
        assertEquals(List.of(), fs.ls("/archive"));
    }
}
