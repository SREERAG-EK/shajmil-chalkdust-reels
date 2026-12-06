#!/usr/bin/perl
# seg.pl file.wav mingap(10ms frames): print speech segments of a 16-bit mono wav
use strict; my ($f, $gap) = @ARGV; $gap ||= 25;
open my $fh, '<:raw', $f or die; local $/; my $d = <$fh>;
my $p = index($d, 'data'); my $rate = unpack('V', substr($d, 24, 4)); my @s = unpack('s<*', substr($d, $p + 8));
my $fr = int($rate / 100); my @e; for (my $i = 0; $i + $fr <= @s; $i += $fr) { my $a = 0; $a += $_ * $_ for @s[$i .. $i + $fr - 1]; push @e, sqrt($a / $fr); }
my @so = sort { $a <=> $b } @e; my $noise = $so[int(@so * .1)]; my $peak = $so[int(@so * .98)]; my $th = $noise + ($peak - $noise) * .06;
my @seg; my ($st, $last) = (-1, -1);
for my $i (0 .. $#e) { if ($e[$i] > $th) { if ($st < 0) { $st = $i } elsif ($i - $last > $gap) { push @seg, [$st, $last]; $st = $i } $last = $i } }
push @seg, [$st, $last] if $st >= 0; my $pe = 0; my $n = 0;
for (@seg) { next if $_->[1] - $_->[0] < 8; $n++; printf "%2d %6.2f - %6.2f  (%.2fs)  gap=%.2f\n", $n, $_->[0] / 100, ($_->[1] + 1) / 100, ($_->[1] + 1 - $_->[0]) / 100, ($_->[0] - $pe) / 100; $pe = $_->[1] + 1 }
