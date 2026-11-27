package inmemoryfilesystem.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("FileSystem: . and .. in paths")
class DotSegmentsTest {
    private final FileSystem fs = new FileSystem();

    @BeforeEach
    void buildTree() {
        fs.mkdir("/docs/drafts");
        fs.writeFile("/docs/todo.txt", "buy beans");
    }

    @Test
    @DisplayName("dot-dot climbs to the parent directory")
    void dotDot() {
        assertEquals("buy beans", fs.readFile("/docs/drafts/../todo.txt"));
    }

    @Test
    @DisplayName("a single dot stays in the same directory")
    void dot() {
        fs.mkdir("/docs/./photos");

        assertEquals(List.of("drafts", "photos", "todo.txt"), fs.ls("/docs/."));
    }

    @Test
    @DisplayName("dot-dot at the root stays at the root")
    void dotDotAtRoot() {
        assertEquals(List.of("docs"), fs.ls("/../.."));
    }

    @Test
    @DisplayName("every call sees the same normalized path, moves included")
    void moveWithDots() {
        fs.move("/docs/drafts/../todo.txt", "/docs/drafts/./todo.txt");

        assertEquals(List.of("todo.txt"), fs.ls("/docs/drafts"));
    }

    @Test
    @DisplayName("empty names are still rejected")
    void emptyNamesStillRejected() {
        assertThrows(IllegalArgumentException.class, () -> fs.ls("/docs//drafts"));
    }
}
