export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';

export default async function AboutPage() {
  const pageContent = await prisma.pageContent.findUnique({
    where: { page: 'about' },
  });

  const content = pageContent?.content
    ? JSON.parse(pageContent.content)
    : {
        title: 'About the Artist',
        subtitle: 'Susan M Pommrehn',
        bio: `To convey an intuition, impression or feeling in a painting for others to view is what inspires me to make art. It is also what motivated me to become a Civil Engineer: to be able to take an idea, form a design or plan, and ultimately see it built. Creating something tangible from an idea which others can use or interpret is satisfying.\n\nI am inspired by that feeling you get after you spend time in nature. I attempt to capture that feeling in oil painting. This approach places subjects among their environment, whether it's springtime Bluebells in Southwest England or the rugged beauty of the Oregon Coast.\n\nAs a Juried Artist with the Cape Cod Art Association in Oil, Charcoal, and Photography, I most enjoy painting people in the context of place or event. I feel that when we are at play, we are most ourselves - we can engross ourselves in our own world of ideas, actions, and feelings.\n\nMy diverse background includes serving as the Light Rail Transit Coordinator for Hennepin County and Ramsey County, Minnesota, and as the first licensed Professional Engineer hired by Barnstable County. This experience in shaping communities and understanding people and place deeply influences my artistic perspective.`,
      };

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-gray-900 mb-4">
            {content?.title || 'About the Artist'}
          </h1>
          <p className="text-2xl text-[#d4af37] font-medium">
            {content?.subtitle || 'Susan M Pommrehn'}
          </p>
        </div>

        <div className="bg-white shadow-lg rounded-lg overflow-hidden mb-12">
          <div className="aspect-[16/9] relative bg-gray-200 flex items-center justify-center">
            <p className="text-gray-400">Artist Photo</p>
          </div>
          <div className="p-8">
            <div className="prose prose-lg max-w-none">
              {content?.bio
                ?.split('\n\n')
                ?.map((paragraph: string, index: number) => (
                  <p key={index} className="text-gray-700 mb-6 leading-relaxed">
                    {paragraph}
                  </p>
                ))}
            </div>
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-8">
          <h2 className="text-2xl font-serif font-bold text-gray-900 mb-6">
            Recognition & Affiliations
          </h2>
          <ul className="space-y-3 text-gray-700">
            <li className="flex items-start">
              <span className="text-[#d4af37] mr-3">•</span>
              <span>
                Juried Artist with the Cape Cod Art Association in Oil,
                Charcoal, and Photography
              </span>
            </li>
            <li className="flex items-start">
              <span className="text-[#d4af37] mr-3">•</span>
              <span>SkyArts Portrait Artist of the Week (March 2021)</span>
            </li>
            <li className="flex items-start">
              <span className="text-[#d4af37] mr-3">•</span>
              <span>Based in Cape Cod, Massachusetts</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}