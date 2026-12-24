export default function Home() {
	return (
		<main className="min-h-screen bg-[#F8F5ED] text-[#262626]">
			<header className="bg-[#102B29] px-8 py-6 text-[#D6B77C]">
				<h1 className="text-3xl font-bold">ShalomBayit HomeMatch AI</h1>
				<p>Find a Home. Build Your Future.</p>
			</header>

			<section className="px-6 py-24 text-center">
				<h2 className="text-5xl font-bold text-[#102B29]">
					Your Dream Home Starts Here
				</h2>
				<p className="mt-6 text-xl">
					Discover properties in the Philippines and Israel with intelligent
					AI-powered property matching.
				</p>

				<div className="mt-12 flex flex-wrap justify-center gap-6">
  <a
  href="/philippines"
  className="rounded-lg bg-[#102B29] px-8 py-4 text-white inline-flex items-center gap-2"
>
  <img
    src="https://flagcdn.com/w40/ph.png"
    alt="Philippines flag"
    className="h-5 w-7 object-cover"
  />
  Explore Philippines
</a>

<a
  href="/israel"
  className="rounded-lg bg-[#D6B77C] px-8 py-4 text-[#102B29] inline-flex items-center gap-2"
>
  <img
    src="https://flagcdn.com/w40/il.png"
    alt="Israel flag"
    className="h-5 w-7 object-cover"
  />
  Explore Israel
</a>
</div>
			</section>

			<section className="grid gap-8 px-8 pb-16 md:grid-cols-2">
				<div id="philippines" className="rounded-xl bg-white p-8 shadow">
					<h3 className="text-2xl font-bold text-[#102B29]">
						🇵🇭 Philippine Condominiums
					</h3>
					<p className="mt-4">
						Explore condominium projects from property developers in the
						Philippines.
					</p>
				</div>

				<div id="israel" className="rounded-xl bg-white p-8 shadow">
					<h3 className="text-2xl font-bold text-[#102B29]">
						🇮🇱 Israel Properties
					</h3>
					<p className="mt-4">
						Discover homes and real estate opportunities in Israel.
					</p>
				</div>
			</section>

			<footer className="bg-[#102B29] p-6 text-center text-[#D6B77C]">
				© 2026 ShalomBayit HomeMatch AI
			</footer>
		</main>
	);
}