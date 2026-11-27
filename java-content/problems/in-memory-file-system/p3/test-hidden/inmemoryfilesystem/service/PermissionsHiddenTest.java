package inmemoryfilesystem.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import inmemoryfilesystem.exception.NoSuchPathException;
import inmemoryfilesystem.exception.PermissionDeniedException;
import inmemoryfilesystem.model.Permission;
import java.util.EnumSet;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("FileSystem: permissions, hidden cases")
class PermissionsHiddenTest {
    private static final Set<Permission> READ_ONLY = Set.of(Permission.READ);
    private static final Set<Permission> WRITE_ONLY = Set.of(Permission.WRITE);
    private static final Set<Permission> NOTHING = Set.of();

    private final FileSystem fs = new FileSystem();

    @BeforeEach
    void buildTree() {
        fs.mkdir("/docs/private");
        fs.mkdir("/archive");
        fs.writeFile("/docs/todo.txt", "buy beans");
        fs.writeFile("/docs/private/diary.txt", "dear diary");
    }

    @Test
    @DisplayName("moving into a directory without WRITE is refused, and nothing moves")
    void moveNeedsWriteOnTheTarget() {
        fs.setPermissions("/archive", READ_ONLY);

        assertThrows(PermissionDeniedException.class, () -> fs.move("/docs/todo.txt", "/archive/todo.txt"));
        assertEquals("buy beans", fs.readFile("/docs/todo.txt"));
        assertEquals(List.of(), fs.ls("/archive"));
    }

    @Test
    @DisplayName("renaming inside a directory without WRITE is refused")
    void renameNeedsWrite() {
        fs.setPermissions("/docs", READ_ONLY);

        assertThrows(PermissionDeniedException.class, () -> fs.rename("/docs/todo.txt", "list.txt"));
        assertEquals(List.of("private", "todo.txt"), fs.ls("/docs"));
    }

    @Test
    @DisplayName("a directory without WRITE still lets you change the content of its files")
    void directoryWriteCoversEntriesOnly() {
        fs.setPermissions("/docs", READ_ONLY);

        fs.writeFile("/docs/todo.txt", "buy milk");

        assertEquals("buy milk", fs.readFile("/docs/todo.txt"));
    }

    @Test
    @DisplayName("a read-only file can still be renamed, because a rename changes its directory")
    void readOnlyFileCanBeRenamed() {
        fs.setPermissions("/docs/todo.txt", READ_ONLY);

        fs.rename("/docs/todo.txt", "list.txt");

        assertEquals("buy beans", fs.readFile("/docs/list.txt"));
        assertThrows(PermissionDeniedException.class, () -> fs.writeFile("/docs/list.txt", "buy milk"));
    }

    @Test
    @DisplayName("permissions travel with an entry when it moves")
    void permissionsMoveWithTheEntry() {
        fs.setPermissions("/docs/private", WRITE_ONLY);

        fs.move("/docs/private", "/archive/private");

        assertThrows(PermissionDeniedException.class, () -> fs.ls("/archive/private"));
    }

    @Test
    @DisplayName("find from a directory without READ throws PermissionDeniedException")
    void findFromUnreadable() {
        fs.setPermissions("/docs/private", WRITE_ONLY);

        assertThrows(PermissionDeniedException.class, () -> fs.find("/docs/private", file -> true));
    }

    @Test
    @DisplayName("a readable file inside an unlistable directory can still be read by its full path")
    void readThroughUnlistableDirectory() {
        fs.setPermissions("/docs/private", WRITE_ONLY);

        assertEquals("dear diary", fs.readFile("/docs/private/diary.txt"));
    }

    @Test
    @DisplayName("ls of a file needs no permission on the file")
    void lsOfFileNeedsNothing() {
        fs.setPermissions("/docs/todo.txt", NOTHING);

        assertEquals(List.of("todo.txt"), fs.ls("/docs/todo.txt"));
    }

    @Test
    @DisplayName("an empty set of permissions allows nothing, and permissions can be given back")
    void emptyThenRestored() {
        fs.setPermissions("/docs/todo.txt", NOTHING);
        assertThrows(PermissionDeniedException.class, () -> fs.readFile("/docs/todo.txt"));
        assertThrows(PermissionDeniedException.class, () -> fs.writeFile("/docs/todo.txt", "x"));

        fs.setPermissions("/docs/todo.txt", EnumSet.allOf(Permission.class));

        assertEquals("buy beans", fs.readFile("/docs/todo.txt"));
    }

    @Test
    @DisplayName("mkdir needs WRITE only on a directory it adds to")
    void mkdirNeedsWriteWhereItCreates() {
        fs.mkdir("/docs/photos");
        fs.setPermissions("/docs", READ_ONLY);

        fs.mkdir("/docs/photos/2026");

        assertEquals(List.of("2026"), fs.ls("/docs/photos"));
        assertThrows(PermissionDeniedException.class, () -> fs.mkdir("/docs/videos/2026"));
        assertEquals(List.of("photos", "private", "todo.txt"), fs.ls("/docs"));
    }

    @Test
    @DisplayName("a root without WRITE refuses new top-level entries")
    void readOnlyRoot() {
        fs.setPermissions("/", READ_ONLY);

        assertThrows(PermissionDeniedException.class, () -> fs.mkdir("/music"));
        assertThrows(PermissionDeniedException.class, () -> fs.writeFile("/top.txt", "x"));
        assertEquals(List.of("archive", "docs"), fs.ls("/"));
    }

    @Test
    @DisplayName("changing the set passed to setPermissions afterwards does not change the entry")
    void permissionsAreCopied() {
        Set<Permission> given = EnumSet.of(Permission.READ);
        fs.setPermissions("/docs/todo.txt", given);

        given.add(Permission.WRITE);

        assertThrows(PermissionDeniedException.class, () -> fs.writeFile("/docs/todo.txt", "buy milk"));
    }

    @Test
    @DisplayName("setPermissions on a missing path throws NoSuchPathException")
    void setPermissionsMissing() {
        assertThrows(NoSuchPathException.class, () -> fs.setPermissions("/nowhere", READ_ONLY));
    }

    @Test
    @DisplayName("null permissions fail fast with NullPointerException")
    void nullPermissions() {
        assertThrows(NullPointerException.class, () -> fs.setPermissions("/docs/todo.txt", null));
        assertEquals("buy beans", fs.readFile("/docs/todo.txt"));
    }
}
