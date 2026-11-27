package dailygrind.music;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.util.Collection;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class IteratorDesignTest {
    @Test
    @DisplayName("Playlist implements Iterable<Track>, so a for-each loop can walk it")
    void playlistIsIterable() {
        assertTrue(Iterable.class.isAssignableFrom(Playlist.class), "Playlist must implement Iterable<Track>");
    }

    @Test
    @DisplayName("Playlist keeps all its fields private")
    void fieldsArePrivate() {
        for (Field field : Playlist.class.getDeclaredFields()) {
            assertTrue(Modifier.isPrivate(field.getModifiers()), "Make Playlist." + field.getName() + " private");
        }
    }

    @Test
    @DisplayName("no public method hands out the track array or a collection of tracks")
    void insidesStayInside() {
        for (Method method : Playlist.class.getMethods()) {
            Class<?> type = method.getReturnType();
            boolean leaks = type.isArray() || Collection.class.isAssignableFrom(type);
            assertFalse(leaks, "Playlist." + method.getName() + " hands out its insides; return an Iterator or Iterable instead");
        }
    }
}
