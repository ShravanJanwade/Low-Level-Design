package inmemoryfilesystem.search;

import static inmemoryfilesystem.search.FileFilter.hasExtension;
import static org.junit.jupiter.api.Assertions.assertEquals;

import inmemoryfilesystem.model.Permission;
import inmemoryfilesystem.service.FileSystem;
import java.util.Optional;
import java.util.Set;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("FileSystem: findFirst")
class FileWalkerTest {
    private final FileSystem fs = new FileSystem();

    @BeforeEach
    void buildTree() {
        fs.mkdir("/docs/drafts");
        fs.mkdir("/music");
        fs.writeFile("/docs/todo.txt", "buy beans");
        fs.writeFile("/docs/drafts/todo.txt", "buy cups");
        fs.writeFile("/music/jazz.mp3", "x".repeat(4_000));
    }

    @Test
    @DisplayName("findFirst returns the first match in find's order")
    void firstInFindOrder() {
        assertEquals(Optional.of("/docs/drafts/todo.txt"), fs.findFirst("/", hasExtension("txt")));
        assertEquals(fs.find("/", hasExtension("txt")).get(0), fs.findFirst("/", hasExtension("txt")).orElseThrow());
    }

    @Test
    @DisplayName("findFirst stops at the first match and never looks at the rest")
    void stopsEarly() {
        int[] looked = {0};

        fs.findFirst("/", file -> ++looked[0] == 1);

        assertEquals(1, looked[0]);
    }

    @Test
    @DisplayName("findFirst with no match is empty, and skips directories it cannot list")
    void emptyAndSkipping() {
        fs.setPermissions("/docs/drafts", Set.of(Permission.WRITE));

        assertEquals(Optional.empty(), fs.findFirst("/", hasExtension("wav")));
        assertEquals(Optional.of("/docs/todo.txt"), fs.findFirst("/", hasExtension("txt")));
    }
}
