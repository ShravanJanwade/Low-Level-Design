package dailygrind.aviary;

import java.util.ArrayList;
import java.util.List;

/** The Sunday air show over the garden café. It takes flyers, so a penguin cannot even be entered. */
public class AirShow {
    public List<String> perform(List<Flyer> flyers) {
        List<String> acts = new ArrayList<>();
        for (Flyer flyer : flyers) {
            acts.add(flyer.fly());
        }
        return acts;
    }
}
