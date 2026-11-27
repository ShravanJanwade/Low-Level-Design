package notification.model;

import java.util.Objects;

/** What to tell the user: a short subject and a body. */
public record Message(String subject, String body) {
    public Message {
        Objects.requireNonNull(subject, "subject");
        Objects.requireNonNull(body, "body");
        if (subject.isBlank() || body.isBlank()) {
            throw new IllegalArgumentException("A message needs a subject and a body");
        }
    }
}
