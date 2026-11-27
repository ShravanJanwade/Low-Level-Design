package inmemorypubsub.service;

import inmemorypubsub.model.Message;

/** Receives each message a push dispatcher delivers. */
@FunctionalInterface
public interface MessageListener {
    void onMessage(Message message);
}
