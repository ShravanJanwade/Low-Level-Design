package dailygrind.music;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.Iterator;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Random;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Playlist")
class PlaylistTest {
    @Test
    @DisplayName("a for-each loop plays the tracks in the order they were added")
    void playsInOrder() {
        assertEquals(List.of("Sunrise", "First Pour", "Steam", "Last Call"), titles(morning()));
    }

    @Test
    @DisplayName("an empty playlist plays nothing")
    void emptyPlaylistPlaysNothing() {
        assertFalse(new Playlist().iterator().hasNext());
    }

    @Test
    @DisplayName("asking for a track after the last one throws NoSuchElementException")
    void nextPastTheEndThrows() {
        Playlist playlist = new Playlist();
        playlist.add(new Track("Solo", 120));
        Iterator<Track> it = playlist.iterator();
        it.next();
        assertThrows(NoSuchElementException.class, it::next);
    }

    @Test
    @DisplayName("a shuffle plays every track exactly once")
    void shufflePlaysEveryTrackOnce() {
        List<String> played = titles(morning().shuffled(new Random(7)));
        assertEquals(4, played.size());
        assertEquals(Set.of("Sunrise", "First Pour", "Steam", "Last Call"), new HashSet<>(played));
    }

    @Test
    @DisplayName("with seed 42, the shuffle plays Last Call, First Pour, Sunrise, Steam")
    void seededShuffleOrder() {
        assertEquals(List.of("Last Call", "First Pour", "Sunrise", "Steam"), titles(morning().shuffled(new Random(42))));
    }

    static Playlist morning() {
        Playlist playlist = new Playlist();
        playlist.add(new Track("Sunrise", 214));
        playlist.add(new Track("First Pour", 187));
        playlist.add(new Track("Steam", 242));
        playlist.add(new Track("Last Call", 199));
        return playlist;
    }

    static List<String> titles(Iterable<Track> tracks) {
        List<String> titles = new ArrayList<>();
        for (Track track : tracks) {
            titles.add(track.title());
        }
        return titles;
    }
}
