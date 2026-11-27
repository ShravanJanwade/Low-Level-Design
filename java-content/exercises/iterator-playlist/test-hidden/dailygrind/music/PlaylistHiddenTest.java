package dailygrind.music;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.ConcurrentModificationException;
import java.util.Iterator;
import java.util.List;
import java.util.Random;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Playlist, hidden cases")
class PlaylistHiddenTest {
    @Test
    @DisplayName("the same seed gives the same shuffle every time")
    void sameSeedSameOrder() {
        Playlist playlist = PlaylistTest.morning();
        assertEquals(PlaylistTest.titles(playlist.shuffled(new Random(99))), PlaylistTest.titles(playlist.shuffled(new Random(99))));
    }

    @Test
    @DisplayName("a shuffle can be played twice and gives the same order both times")
    void shuffleCanBeReplayed() {
        Iterable<Track> shuffle = PlaylistTest.morning().shuffled(new Random(5));
        assertEquals(PlaylistTest.titles(shuffle), PlaylistTest.titles(shuffle));
    }

    @Test
    @DisplayName("shuffling leaves the playlist's own order alone")
    void shuffleDoesNotReorderThePlaylist() {
        Playlist playlist = PlaylistTest.morning();
        PlaylistTest.titles(playlist.shuffled(new Random(42)));
        assertEquals(List.of("Sunrise", "First Pour", "Steam", "Last Call"), PlaylistTest.titles(playlist));
    }

    @Test
    @DisplayName("adding a track while the playlist is playing fails fast")
    void addingDuringPlayFailsFast() {
        Playlist playlist = PlaylistTest.morning();
        Iterator<Track> it = playlist.iterator();
        it.next();
        playlist.add(new Track("Encore", 180));
        assertThrows(ConcurrentModificationException.class, it::next);
    }

    @Test
    @DisplayName("asking hasNext() many times does not skip a track")
    void hasNextDoesNotMove() {
        Iterator<Track> it = PlaylistTest.morning().iterator();
        assertTrue(it.hasNext());
        assertTrue(it.hasNext());
        assertEquals("Sunrise", it.next().title());
    }

    @Test
    @DisplayName("removing through an iterator is not allowed")
    void iteratorIsReadOnly() {
        Iterator<Track> it = PlaylistTest.morning().iterator();
        it.next();
        assertThrows(UnsupportedOperationException.class, it::remove);
    }

    @Test
    @DisplayName("tracks added past the first capacity are all played")
    void growsPastTheFirstCapacity() {
        Playlist playlist = new Playlist();
        for (int i = 1; i <= 10; i++) {
            playlist.add(new Track("Track " + i, 100 + i));
        }
        List<String> played = PlaylistTest.titles(playlist);
        assertEquals(10, played.size());
        assertEquals("Track 10", played.get(9));
    }
}
