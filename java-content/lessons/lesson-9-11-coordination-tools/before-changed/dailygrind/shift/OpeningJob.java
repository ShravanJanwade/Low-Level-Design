package dailygrind.shift;

import java.util.Objects;

/** One job on the café's opening checklist: a name and the work to do. */
public record OpeningJob(String name, Runnable work) {
    public OpeningJob {
        Objects.requireNonNull(name, "name");
        Objects.requireNonNull(work, "work");
    }
}
