
type AppFormHeaderProps = {
  isMainHeader?: boolean;
  isCompulsary?: boolean;
  title: string;
};

export function AppFormHeader({ isMainHeader = false, title='', isCompulsary=false }: AppFormHeaderProps) {
  return isMainHeader ? (
    <div className="flex items-center space-x-8">
      <div className="w-1 h-5 bg-headerHighlight rounded-sm" />
      <h1 className="text-2xl font-semibold text-foreground">{title}{isCompulsary && <span className="text-danger">*</span>}</h1>
    </div>
  ) : (
    <h5 className="text-lg text-foreground">{title}</h5>
  );
}
