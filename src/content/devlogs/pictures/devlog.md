---
title: Project Summary
date: 2026-06-06
---

The project is inspired by [ASCII Theater](https://ascii.theater/). The biggest difference being that this exhibit includes audio where ASCII Theater is silent. I would have liked to have this program be accessible over ssh, but having such a program play audio was infeasible. To keep the program size small, the audio file is not bundled and is instead downloaded at runtime. I've hosted the song in HLS format so it can be streamed without having to download the whole file up front. I experimented with having the program save the audio to disk while playing so that it would only have to be downloaded once but eventually gave up and stuck with streaming.

I used the python TUI framework [Textual](https://textual.textualize.io/) for this project. Truthfully it may not have been the best tool for the job, the animation is pretty choppy and I wrestled with the framework to do what I was trying to do.

The pictures were generated using [ASCII-Colorizer](https://github.com/Cod-e-Codes/ascii-colorizer). I considered dynamically generating the pictures based on screen size, but this library uses numpy and is a bit heavy to start up so I didn't bother. I like to position this as dictating the viewing experience with taste.

Thanks to Jack and the CTS-NL crowd for putting this jam on! It was a great excuse to explore the world of text-based applications, which has a lot more depth than I realized.
