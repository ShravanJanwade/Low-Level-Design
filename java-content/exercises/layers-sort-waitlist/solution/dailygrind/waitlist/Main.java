package dailygrind.waitlist;

import dailygrind.waitlist.exception.NobodyFitsException;
import dailygrind.waitlist.service.WaitlistService;

/** The driver: three parties wait, and three tables come free. */
public class Main {
    public static void main(String[] args) {
        WaitlistService waitlist = WaitlistApp.start();
        waitlist.join("Maya", 6);
        waitlist.join("Sam", 2);
        waitlist.join("Priya", 4);

        System.out.println("A table for 4 calls " + waitlist.callNext(4).name());
        System.out.println("A table for 6 calls " + waitlist.callNext(6).name());
        try {
            waitlist.callNext(2);
        } catch (NobodyFitsException e) {
            System.out.println(e.getMessage());
        }
        System.out.println("Still waiting: " + waitlist.waiting());
    }
}
