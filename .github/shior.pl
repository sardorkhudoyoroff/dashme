# Havola ostida (Telegram va boshqalarda) chiqadigan shior. Bu dasturlar JavaScript ni ishlatmaydi va bazani o‘qimaydi,
# shuning uchun yozuv index.html ning o‘zida turishi kerak. Egasi sozlamalarda saqlagan shiorni shu skript ko‘chirib qo‘yadi.
# Ishlatish: perl .github/shior.pl hujjat.json   (hujjat.json: Firestore dagi ommaviy/profil)
use strict; use warnings; use utf8;
use JSON::PP;
binmode STDOUT, ':encoding(UTF-8)'; binmode STDERR, ':encoding(UTF-8)';

sub oqi { my $nom = shift; open my $f, '<:raw:encoding(UTF-8)', $nom or die "$nom ochilmadi\n"; local $/; return scalar <$f> }

my $json = JSON::PP->new;
my $hujjat = $json->decode(oqi($ARGV[0]));
die "Bu profil hujjati emas\n" unless ref $hujjat eq 'HASH' && ($hujjat->{name} // '') =~ m{/ommaviy/profil$};
my $sayt = $hujjat->{fields}{sayt}{stringValue};
my $matn = defined $sayt ? $json->decode($sayt)->{matn} : undef;
my $saqlangan = ref $matn eq 'HASH' && ref $matn->{shior_html} eq 'HASH' ? $matn->{shior_html}{uz} : undef;

# Egasi hech narsa saqlamagan bo‘lsa, saytdagi kabi asl shior turadi (matnlar.js da birinchi turgani o‘zbekchasi)
my $shior = defined $saqlangan && !ref $saqlangan && $saqlangan =~ /\S/ ? $saqlangan : undef;
if (defined $shior) { $shior =~ s/\*([^*]+)\*/$1/g }
else {
  ($shior) = oqi('js/matnlar.js') =~ /shior_html: "([^"]+)"/ or die "Asl shior topilmadi\n";
  $shior =~ s/<[^>]+>//g;
}
$shior =~ s/\s+/ /g; $shior =~ s/^ | $//g;
$shior = substr($shior, 0, 199) . '…' if length $shior > 200;
$shior .= '.' unless $shior =~ /[.!?…]$/;

my %belgi = ('&' => '&amp;', '<' => '&lt;', '>' => '&gt;', '"' => '&quot;');
(my $xavfsiz = $shior) =~ s/([&<>"])/$belgi{$1}/g;

my $sahifa = oqi('index.html'); my $eski = $sahifa;
my $soni = $sahifa =~ s/(<meta property="og:description" content=")[^"]*(">)/$1$xavfsiz$2/g;
die "index.html da og:description bitta bo‘lishi kerak\n" unless $soni == 1;
if ($sahifa eq $eski) { print "O‘zgarish yo‘q: $shior\n"; exit }
open my $f, '>:raw:encoding(UTF-8)', 'index.html' or die "index.html yozilmadi\n";
print $f $sahifa; close $f or die "index.html yozilmadi\n";
print "Yangilandi: $shior\n";
