<template>
  <div style="width: 90%; margin: 0 auto">
    <el-button-group>
      <el-button
        type="primary"
        size="mini"
        icon="el-icon-printer"
        style="margin-top: 20px"
        @click="printReport"
      >打印</el-button>
      <el-button
        type="danger"
        size="mini"
        icon="el-icon-close"
        style="margin-top: 20px"
        @click="closePreview"
      >关闭</el-button>
    </el-button-group>
    <!--<div v-html="reportRaw">-->
    <div
      id="content"
      style="margin-top:24px; height:100%"
    ></div>
  </div>
</template>

<script>
export default {
  name: "Reports",
  props: {
    layerid: {
      //自动注入的layerid
      type: String,
      default: "",
    },
    reportRaw: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      iframe: null,
    };
  },
  methods: {
    closePreview() {
      this.$layer.close(this.layerid);
    },
    printReport() {
      /*let iframe = document.createElement("iframe");
      iframe.style.display = "none";
      document.body.appendChild(iframe);
      let doc = iframe.contentWindow.document;
      doc.write(this.reportRaw);
      doc.close();*/
      this.iframe.contentWindow.print();
    },
  },
  mounted: function () {
    //console.log(this.reportRaw);

    this.$nextTick(function () {
      this.iframe = document.createElement("iframe");
      let content = document.getElementById("content");

      this.iframe.setAttribute("scrolling", "no");
      this.iframe.setAttribute("frameborder", 0);
      //console.log(content);
      content.appendChild(this.iframe);
      let doc = this.iframe.contentWindow.document;
      doc.write(this.reportRaw);
      doc.close();
    });
  },
};
</script>

<!-- Add "scoped" attribute to limit CSS to this component only -->
<style scoped>
</style>