package dailygrind.downloads;

import java.util.Objects;
import java.util.Optional;
import java.util.concurrent.Semaphore;
import java.util.concurrent.TimeUnit;

/** Downloads menu photos for the menu boards, never more than maxAtOnce at the same time. */
public final class PhotoDownloader {
    private final PhotoServer server;
    private final Semaphore slots;

    public PhotoDownloader(PhotoServer server, int maxAtOnce) {
        if (maxAtOnce < 1) {
            throw new IllegalArgumentException("maxAtOnce must be at least 1, got " + maxAtOnce);
        }
        this.server = Objects.requireNonNull(server, "server");
        this.slots = new Semaphore(maxAtOnce, true);
    }

    /** Waits for a free slot, then downloads one photo. */
    public byte[] download(String name) throws InterruptedException {
        Objects.requireNonNull(name, "name");
        slots.acquire();
        try {
            return server.fetch(name);
        } finally {
            slots.release();
        }
    }

    /** Downloads one photo if a slot frees up within the timeout; empty if none did. */
    public Optional<byte[]> tryDownload(String name, long timeout, TimeUnit unit)
            throws InterruptedException {
        Objects.requireNonNull(name, "name");
        if (!slots.tryAcquire(timeout, unit)) {
            return Optional.empty();
        }
        try {
            return Optional.of(server.fetch(name));
        } finally {
            slots.release();
        }
    }

    /** How many more downloads could start right now. */
    public int freeSlots() {
        return slots.availablePermits();
    }
}
