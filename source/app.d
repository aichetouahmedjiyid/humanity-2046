module app;

import assets;
import http;
import router;
import core.sync.semaphore : Semaphore;
import core.time : MonoTime, seconds, msecs;
import std.getopt : getopt;
import std.parallelism : TaskPool, task;
import std.socket;
import std.stdio : writeln, stderr;
import std.string : indexOf;

// Budget absolu depuis accept(), y compris le temps passé dans la file.
Response receive(Socket client, Files files, MonoTime deadline) {
    char[headerLimit] buffer;
    size_t used;
    while (used < buffer.length) {
        auto left = deadline - MonoTime.currTime;
        if (left < 1.msecs) break;
        client.setOption(SocketOptionLevel.SOCKET, SocketOption.RCVTIMEO, left);
        auto count = client.receive(buffer[used..$]);
        if (count < 0) break;
        if (count == 0) return invalid();
        used += count;
        auto end = buffer[0..used].indexOf("\r\n\r\n");
        if (end < 0) continue;
        return dispatch(buffer[0..end].idup, files);
    }
    return incomplete(used);
}

void serve(Socket client, Files files, Semaphore slots, MonoTime deadline) {
    scope(exit) slots.notify();
    scope(exit) client.close();
    try {
        auto data = receive(client, files, deadline).encode();
        auto until = MonoTime.currTime + 5.seconds;
        while (data.length) {
            auto left = until - MonoTime.currTime;
            if (left < 1.msecs) return;
            client.setOption(SocketOptionLevel.SOCKET, SocketOption.SNDTIMEO, left);
            auto sent = client.send(data);
            if (sent <= 0) return;
            data = data[sent..$];
        }
    } catch (Exception) {
        stderr.writeln("Connexion interrompue.");
    }
}

void listen(string host, ushort port, Files files) {
    import core.thread : Thread;
    auto server = new TcpSocket;
    scope(exit) server.close();
    server.setOption(SocketOptionLevel.SOCKET, SocketOption.REUSEADDR, true);
    server.bind(new InternetAddress(host, port));
    server.listen(16);
    auto pool = new TaskPool(4);
    scope(exit) pool.finish();
    // Au plus huit connexions acceptées, en attente ou en traitement.
    auto slots = new Semaphore(8);
    writeln("Musée ouvert sur http://", host, ":", port);
    while (true) {
        slots.wait();
        Socket client;
        try {
            client = server.accept();
            pool.put(task!serve(client, files, slots, MonoTime.currTime + 5.seconds));
        } catch (Exception) {
            if (client !is null) client.close();
            slots.notify();
            stderr.writeln("Connexion refusée. Nouvelle tentative.");
            Thread.sleep(100.msecs);
        }
    }
}

int main(string[] args) {
    import core.sys.posix.signal : signal, SIGPIPE, SIG_IGN;
    import std.file : FileException;
    signal(SIGPIPE, SIG_IGN);
    string host = "127.0.0.1";
    uint port = 8082;
    bool generate;
    enum usage = "./server [--host ADRESSE] [--port 1..65535] [--export]";
    try {
        auto opts = getopt(args, "host", &host, "port", &port, "export", &generate);
        if (opts.helpWanted) {
            writeln(usage);
            return 0;
        }
        if (!host.length || !port || port > ushort.max || args.length != 1)
            throw new Exception("Options invalides");
    } catch (Exception) {
        stderr.writeln("Options invalides. Utilisation : ", usage);
        return 1;
    }
    try {
        if (generate) exportMuseum();
        else listen(host, cast(ushort)port, loadAssets());
        return 0;
    } catch (SocketException) {
        stderr.writeln("Écoute impossible. Vérifiez l’adresse et la disponibilité du port ", port, ".");
    } catch (FileException) {
        stderr.writeln("Fichiers du musée inaccessibles. Vérifiez le dossier et ses permissions.");
    } catch (Exception e) {
        stderr.writeln("Serveur arrêté. ", e.msg);
    }
    return 1;
}
