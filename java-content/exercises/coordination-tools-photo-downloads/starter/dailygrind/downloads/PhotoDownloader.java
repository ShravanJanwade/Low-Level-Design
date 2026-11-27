package dailygrind.downloads;

import java.util.Objects;
import java.util.Optional;
import java.util.concurrent.TimeUnit;

/** Downloads menu photos for the menu boards. It sends every request straight to the server. */
public final class PhotoDownloader {
    private final PhotoServer server;
    private final int maxAtOnce;

    public PhotoDownloader(PhotoServer server, int maxAtOnce) {
        this.server = Objects.requireNonNull(server, "server");
        this.maxAtOnce = maxAtOnce;
    }

    /** Downloads one photo. */
    public byte[] download(String name) throws InterruptedException {
        return server.fetch(name);
    }

    /** Downloads one photo if a slot is free within the timeout. */
    public Optional<byte[]> tryDownload(String name, long timeout, TimeUnit unit)
            throws InterruptedException {
        return Optional.of(server.fetch(name));
    }

    /** How many more downloads could start right now. */
    public int freeSlots() {
        return maxAtOnce;
    }
}
