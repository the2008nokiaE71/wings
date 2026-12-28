package com.example.wings;

import android.app.Activity;
import android.content.res.ColorStateList;
import android.graphics.Typeface;
import android.os.Bundle;
import android.text.TextUtils;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

import java.util.List;
import java.util.Set;

public final class MainActivity extends Activity {
    private SightingsStore sightingsStore;
    private LinearLayout contentContainer;
    private Button birdsTab;
    private Button myListTab;
    private boolean showingSightings;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        sightingsStore = new SightingsStore(this);

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(getColor(R.color.background));

        LinearLayout header = new LinearLayout(this);
        header.setOrientation(LinearLayout.VERTICAL);
        header.setBackgroundColor(getColor(R.color.camo_dark));
        header.setPadding(dp(20), dp(24), dp(20), dp(16));

        TextView title = createText(getString(R.string.app_name), 30, R.color.white, true);
        header.addView(title);

        TextView subtitle = createText(getString(R.string.header_subtitle), 14, R.color.camo_light, false);
        subtitle.setPadding(0, dp(4), 0, 0);
        header.addView(subtitle);

        LinearLayout tabs = new LinearLayout(this);
        tabs.setOrientation(LinearLayout.HORIZONTAL);
        tabs.setPadding(0, dp(16), 0, 0);

        birdsTab = createTab(getString(R.string.tab_birds));
        myListTab = createTab(getString(R.string.tab_my_list));
        tabs.addView(birdsTab, createTabLayoutParams());
        tabs.addView(myListTab, createTabLayoutParams());
        header.addView(tabs);

        root.addView(header, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT
        ));

        ScrollView scrollView = new ScrollView(this);
        scrollView.setFillViewport(true);
        scrollView.setBackgroundColor(getColor(R.color.background));

        contentContainer = new LinearLayout(this);
        contentContainer.setOrientation(LinearLayout.VERTICAL);
        contentContainer.setPadding(dp(16), dp(16), dp(16), dp(24));
        scrollView.addView(contentContainer, new ScrollView.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT
        ));

        root.addView(scrollView, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                0,
                1
        ));
        setContentView(root);

        birdsTab.setOnClickListener(view -> {
            showingSightings = false;
            render();
        });
        myListTab.setOnClickListener(view -> {
            showingSightings = true;
            render();
        });

        render();
    }

    private void render() {
        updateTabStyles();
        contentContainer.removeAllViews();

        List<Bird> birds = BirdRepository.getBirds();
        Set<String> savedIds = sightingsStore.getBirdIds();
        String summary = showingSightings
                ? getString(R.string.my_list_count, savedIds.size())
                : getString(R.string.offline_birds, birds.size());
        TextView summaryView = createText(summary, 14, R.color.text_secondary, false);
        summaryView.setPadding(0, 0, 0, dp(12));
        contentContainer.addView(summaryView);

        if (!showingSightings) {
            for (Bird bird : birds) {
                addBirdRow(bird);
            }
            return;
        }

        if (savedIds.isEmpty()) {
            TextView emptyView = createText(getString(R.string.empty_sightings), 16, R.color.text_secondary, false);
            emptyView.setGravity(Gravity.CENTER);
            emptyView.setPadding(dp(24), dp(48), dp(24), dp(48));
            contentContainer.addView(emptyView);
            return;
        }

        for (Bird bird : birds) {
            if (savedIds.contains(bird.getId())) {
                addBirdRow(bird);
            }
        }
    }

    private void addBirdRow(Bird bird) {
        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        row.setGravity(Gravity.CENTER_VERTICAL);
        row.setBackgroundResource(R.drawable.bg_card);
        row.setPadding(dp(12), dp(12), dp(12), dp(12));
        LinearLayout.LayoutParams rowParams = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT
        );
        rowParams.setMargins(0, 0, 0, dp(10));
        contentContainer.addView(row, rowParams);

        ImageView icon = new ImageView(this);
        icon.setImageResource(R.drawable.ic_bird);
        icon.setContentDescription(getString(R.string.bird_icon));
        LinearLayout.LayoutParams iconParams = new LinearLayout.LayoutParams(dp(48), dp(48));
        iconParams.setMargins(0, 0, dp(12), 0);
        row.addView(icon, iconParams);

        LinearLayout details = new LinearLayout(this);
        details.setOrientation(LinearLayout.VERTICAL);
        row.addView(details, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));

        details.addView(createText(bird.getName(), 17, R.color.text_primary, true));

        TextView scientificName = createText(bird.getScientificName(), 13, R.color.text_secondary, false);
        scientificName.setTypeface(Typeface.create(Typeface.DEFAULT, Typeface.ITALIC));
        details.addView(scientificName);

        TextView location = createText(bird.getLocation(), 13, R.color.text_secondary, false);
        location.setPadding(0, dp(2), 0, 0);
        details.addView(location);

        TextView description = createText(bird.getDescription(), 13, R.color.text_primary, false);
        description.setPadding(0, dp(4), 0, 0);
        description.setMaxLines(2);
        description.setEllipsize(TextUtils.TruncateAt.END);
        details.addView(description);

        boolean added = sightingsStore.isAdded(bird.getId());
        Button action = new Button(this);
        action.setAllCaps(false);
        action.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12);
        action.setText(added ? R.string.remove : R.string.add);
        action.setBackgroundTintList(ColorStateList.valueOf(getColor(added ? R.color.camo_light : R.color.camo_green)));
        action.setTextColor(getColor(added ? R.color.camo_dark : R.color.white));
        action.setOnClickListener(view -> {
            if (sightingsStore.isAdded(bird.getId())) {
                sightingsStore.remove(bird.getId());
            } else {
                sightingsStore.add(bird.getId());
            }
            render();
        });
        LinearLayout.LayoutParams actionParams = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT,
                ViewGroup.LayoutParams.WRAP_CONTENT
        );
        actionParams.setMargins(dp(8), 0, 0, 0);
        row.addView(action, actionParams);
    }

    private Button createTab(String text) {
        Button tab = new Button(this);
        tab.setText(text);
        tab.setAllCaps(false);
        tab.setTextSize(TypedValue.COMPLEX_UNIT_SP, 14);
        tab.setPadding(dp(8), 0, dp(8), 0);
        return tab;
    }

    private LinearLayout.LayoutParams createTabLayoutParams() {
        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1);
        params.setMargins(dp(4), 0, dp(4), 0);
        return params;
    }

    private void updateTabStyles() {
        styleTab(birdsTab, !showingSightings);
        styleTab(myListTab, showingSightings);
    }

    private void styleTab(Button tab, boolean selected) {
        tab.setBackgroundTintList(ColorStateList.valueOf(getColor(selected ? R.color.camo_light : R.color.camo_mid)));
        tab.setTextColor(getColor(selected ? R.color.camo_dark : R.color.white));
    }

    private TextView createText(String text, float size, int colorResource, boolean bold) {
        TextView view = new TextView(this);
        view.setText(text);
        view.setTextSize(TypedValue.COMPLEX_UNIT_SP, size);
        view.setTextColor(getColor(colorResource));
        if (bold) {
            view.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        }
        return view;
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }
}
