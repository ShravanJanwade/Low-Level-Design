package dailygrind.preorders;

import java.io.IOException;

/** The line to the till. It runs over the café's network, so every call can fail with an IOException. */
public interface TillConnection {
    void send(String row) throws IOException;

    String read(String key) throws IOException;
}
