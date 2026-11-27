package dailygrind.shift;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTimeoutPreemptively;

import java.time.Duration;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Morning opening")
class OpeningTest {
    @Test
    @DisplayName("the doors open only after every job is done")
    void waitsForEveryJob() throws InterruptedException {
        List<String> ready = Collections.synchronizedList(new ArrayList<>());
        List<OpeningJob> jobs =
                List.of(
                        new OpeningJob("espresso", () -> ready.add("espresso")),
                        new OpeningJob("tills", () -> ready.add("tills")),
                        new OpeningJob("menu", () -> ready.add("menu")));

        new MorningOpening().open(jobs);

        assertEquals(Set.of("espresso", "tills", "menu"), Set.copyOf(ready));
    }

    @Test
    @DisplayName("a job that throws still counts as done, so the doors still open")
    void failingJobStillCounts() {
        List<OpeningJob> jobs =
                List.of(
                        new OpeningJob(
                                "menu",
                                () -> {
                                    throw new IllegalStateException("menu board offline");
                                }),
                        new OpeningJob("tills", () -> {}));

        assertTimeoutPreemptively(Duration.ofSeconds(5), () -> new MorningOpening().open(jobs));
    }
}
