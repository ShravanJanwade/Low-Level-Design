package dailygrind.ordering;

/** Sends one text message, perhaps slowly, through an outside provider. */
public interface TextSender {
    void send(String customer, String text);
}
