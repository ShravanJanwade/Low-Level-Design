package ridesharing.strategy;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import ridesharing.model.Driver;
import ridesharing.model.Location;

@DisplayName("MaxDistanceMatcher")
class MaxDistanceMatcherTest {
    private final MatchingStrategy matcher = new MaxDistanceMatcher(new NearestDriverMatcher(), 5);

    @Test
    @DisplayName("a driver farther away than the limit is never offered the ride")
    void farDriverIsSkipped() {
        List<Driver> free = List.of(new Driver("D1", new Location(9, 9)));

        assertEquals(Optional.empty(), matcher.match(new Location(0, 0), free));
    }

    @Test
    @DisplayName("among the drivers within the limit, the wrapped matcher chooses")
    void innerMatcherChooses() {
        List<Driver> free = List.of(
                new Driver("D1", new Location(4, 0)),
                new Driver("D2", new Location(1, 1)),
                new Driver("D3", new Location(9, 9)));

        assertEquals("D2", matcher.match(new Location(0, 0), free).orElseThrow().id());
    }
}
